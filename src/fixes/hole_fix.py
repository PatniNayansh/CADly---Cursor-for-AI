"""Hole resize fix for GEN-001 and FDM-003 violations."""

import logging
import textwrap
from src.fusion.client import FusionClient
from src.dfm.rules import get_nearest_standard_drill
from .base import BaseFix, FixResult

logger = logging.getLogger(__name__)


class HoleFix(BaseFix):
    """Resize holes to standard drill sizes or minimum diameters."""

    async def apply(
        self,
        feature_id: str,
        current_diameter_mm: float,
        target_diameter_mm: float | None = None,
        rule_id: str = "GEN-001",
        **kwargs,
    ) -> FixResult:
        """Fix GEN-001/FDM-003: Resize hole via sketch circle manipulation."""
        if target_diameter_mm is None:
            target_diameter_mm = get_nearest_standard_drill(current_diameter_mm)

        if abs(current_diameter_mm - target_diameter_mm) < 0.01:
            return FixResult(True, rule_id, feature_id,
                             "Hole already at target size",
                             current_diameter_mm, target_diameter_mm)

        current_radius_cm = current_diameter_mm / 20.0
        target_radius_cm = target_diameter_mm / 20.0

        current_diameter_cm = current_diameter_mm / 10.0
        target_diameter_cm = target_diameter_mm / 10.0

        script = textwrap.dedent(f"""\
            import adsk.core
            import adsk.fusion

            found = False
            debug = []
            target_dia_mm = {target_diameter_mm}
            current_dia_cm = {current_diameter_cm}
            target_dia_cm = {target_diameter_cm}

            # Strategy 1: Delete matching HoleFeature and recreate with new diameter.
            # Setting param.value doesn't trigger geometry recompute in exec(),
            # but creating a new feature (features.add()) always does.
            hole_features = rootComp.features.holeFeatures
            debug.append({{'hole_feature_count': hole_features.count}})

            for hi in range(hole_features.count):
                h = hole_features.item(hi)
                try:
                    dia_val = h.holeDiameter.value
                    debug.append({{'index': hi, 'diameter_cm': round(dia_val, 4)}})

                    if abs(dia_val - current_dia_cm) < 0.02:
                        # Found the hole to fix — get its position before deleting
                        # Get the face the hole is on and the point
                        hole_point = None
                        hole_face = None

                        # Get sketch points from the hole's linked sketch
                        try:
                            linked_sketches = h.linkedFeatures
                        except:
                            linked_sketches = None

                        # Get hole center from cylindrical face
                        for fi in range(rootComp.bRepBodies.item(rootComp.bRepBodies.count - 1).faces.count):
                            face = rootComp.bRepBodies.item(rootComp.bRepBodies.count - 1).faces.item(fi)
                            geo = face.geometry
                            if hasattr(geo, 'radius') and abs(geo.radius - dia_val / 2.0) < 0.005:
                                hole_point = geo.origin
                                debug.append({{'found_cyl_face': fi, 'origin': [round(hole_point.x, 3), round(hole_point.y, 3), round(hole_point.z, 3)]}})
                                break

                        # Delete hole via timeline
                        timeline = design.timeline
                        deleted = False
                        for ti in range(timeline.count - 1, -1, -1):
                            item = timeline.item(ti)
                            try:
                                if item.entity and item.entity == h:
                                    item.deleteMe()
                                    deleted = True
                                    debug.append({{'deleted_timeline': ti}})
                                    break
                            except:
                                pass

                        if deleted and hole_point:
                            # Recreate hole with new diameter using HoleFeature API
                            body = rootComp.bRepBodies.item(rootComp.bRepBodies.count - 1)

                            # Find the top face to place the hole on
                            top_face = None
                            max_z = -999
                            for fi in range(body.faces.count):
                                f = body.faces.item(fi)
                                geo = f.geometry
                                if hasattr(geo, 'normal'):
                                    c = f.centroid
                                    if c.z > max_z:
                                        max_z = c.z
                                        top_face = f

                            if top_face:
                                # Create sketch on top face for hole placement
                                sketch = rootComp.sketches.add(top_face)
                                pt = sketch.modelToSketchSpace(hole_point)
                                sketch_point = sketch.sketchPoints.add(pt)

                                hole_input = rootComp.features.holeFeatures.createSimpleInput(
                                    adsk.core.ValueInput.createByReal(target_dia_cm)
                                )
                                hole_input.setPositionBySketchPoint(sketch_point)
                                hole_input.setAllExtent(adsk.fusion.ExtentDirections.NegativeExtentDirection)
                                rootComp.features.holeFeatures.add(hole_input)

                                found = True
                                result['method'] = 'hole_recreated'
                                result['old_dia'] = round(dia_val, 4)
                                result['new_dia'] = round(target_dia_cm, 4)
                                debug.append({{'recreated': True}})
                            else:
                                debug.append({{'error': 'no_top_face'}})
                        elif deleted:
                            debug.append({{'error': 'deleted_but_no_position'}})

                        break
                except Exception as e:
                    debug.append({{'error': str(e)}})

            # Strategy 2: Search sketch circles (fallback for sketch-based holes)
            if not found:
                for si in range(rootComp.sketches.count):
                    sketch = rootComp.sketches.item(si)
                    circles = sketch.sketchCurves.sketchCircles
                    for ci in range(circles.count):
                        c = circles.item(ci)
                        r = c.radius
                        if abs(r - {current_radius_cm}) < 0.005:
                            c.radius = {target_radius_cm}
                            found = True
                            result['method'] = 'sketch_circle'
                            debug.append({{'sketch_circle_fixed': True}})
                            break
                    if found:
                        break

            result['found'] = found
            result['debug'] = debug
        """)

        try:
            resp = await self.client.execute_script(script)
        except Exception as e:
            return FixResult(False, rule_id, feature_id,
                             f"Script execution failed: {e}",
                             current_diameter_mm, target_diameter_mm)

        if not resp.get("found", False):
            debug = resp.get("debug", [])
            logger.warning(f"Hole fix failed. Debug info: {debug}")
            return FixResult(False, rule_id, feature_id,
                             f"No hole found at {current_diameter_mm:.2f}mm diameter. "
                             f"Found {len(debug)} features. Manual fix needed.",
                             current_diameter_mm, target_diameter_mm)

        # Validate with retry
        async def check():
            holes = await self.client.get("analyze_holes")
            return any(
                abs(h["diameter_mm"] - target_diameter_mm) < 0.2
                for h in holes.get("holes", [])
            )

        if await self.validate_with_retry(check):
            return FixResult(True, rule_id, feature_id,
                             f"Resized hole from {current_diameter_mm:.2f}mm to {target_diameter_mm:.1f}mm",
                             current_diameter_mm, target_diameter_mm)

        # Validation failed — rollback
        await self.rollback()
        return FixResult(False, rule_id, feature_id,
                         "Hole resized but geometry did not update, rolled back",
                         current_diameter_mm, target_diameter_mm, rolled_back=True)
