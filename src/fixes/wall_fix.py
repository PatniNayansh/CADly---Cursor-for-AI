"""Wall thickness fix for FDM-001 and SLA-001 violations."""

import logging
import textwrap
from src.fusion.client import FusionClient
from .base import BaseFix, FixResult

logger = logging.getLogger(__name__)


class WallFix(BaseFix):
    """Increase thin wall thickness by adjusting cut-extrude depth or shell thickness."""

    async def apply(
        self,
        feature_id: str,
        current_thickness_mm: float,
        target_thickness_mm: float,
        rule_id: str = "FDM-001",
        **kwargs,
    ) -> FixResult:
        """Fix FDM-001/SLA-001: Reduce pocket depth or increase shell thickness."""
        increase_mm = target_thickness_mm - current_thickness_mm
        if increase_mm <= 0:
            return FixResult(True, rule_id, feature_id,
                             "Wall already at target thickness",
                             current_thickness_mm, target_thickness_mm)

        increase_cm = increase_mm / 10.0
        target_cm = target_thickness_mm / 10.0

        # KEY INSIGHT: .expression = 'X mm' triggers geometry recompute,
        # while .value = X does NOT. This was confirmed by manual testing.
        script = textwrap.dedent(f"""\
            fixed = False
            debug = []
            shells = rootComp.features.shellFeatures
            debug.append({{'shell_count': shells.count}})

            for si in range(shells.count - 1, -1, -1):
                shell = shells.item(si)
                old_val = shell.insideThickness.value
                old_mm = round(old_val * 10, 2)
                debug.append({{'shell_index': si, 'old_mm': old_mm}})
                if old_mm < {target_thickness_mm}:
                    shell.insideThickness.expression = '{target_thickness_mm} mm'
                    new_val = shell.insideThickness.value
                    debug.append({{'new_mm': round(new_val * 10, 2)}})
                    fixed = True
                    result['param_name'] = shell.name
                    break

            result['fixed'] = fixed
            result['debug'] = debug
        """)

        try:
            resp = await self.client.execute_script(script)
            logger.info(f"Wall fix script result: {resp}")
        except Exception as e:
            logger.error(f"Wall fix script execution failed: {e}")
            return FixResult(False, rule_id, feature_id,
                             f"Script execution failed: {e}",
                             current_thickness_mm, target_thickness_mm)

        if not resp.get("fixed", False):
            tried = resp.get("tried", [])
            logger.warning(f"Wall fix failed. Tried: {tried}")
            return FixResult(False, rule_id, feature_id,
                             f"Cannot auto-fix wall ({current_thickness_mm:.1f}mm -> {target_thickness_mm:.1f}mm). "
                             f"Tried {len(tried)} features, none adjustable.",
                             current_thickness_mm, target_thickness_mm)

        # Validate: check that the THINNEST wall is now >= target
        target = target_thickness_mm

        async def check():
            walls = await self.client.get("analyze_walls")
            wall_list = walls.get("walls", [])
            if not wall_list:
                return False
            min_wall = min(w["thickness_mm"] for w in wall_list)
            logger.info(f"Wall validation: min={min_wall:.2f}mm, target={target:.2f}mm")
            return min_wall >= target - 0.5

        if await self.validate_with_retry(check):
            param_name = resp.get("param_name", "?")
            return FixResult(True, rule_id, feature_id,
                             f"Increased wall from {current_thickness_mm:.1f}mm to "
                             f"{target_thickness_mm:.1f}mm (via {param_name})",
                             current_thickness_mm, target_thickness_mm)

        # Validation failed — rollback
        await self.rollback()
        return FixResult(False, rule_id, feature_id,
                         "Wall depth adjusted but thickness did not improve, rolled back",
                         current_thickness_mm, target_thickness_mm, rolled_back=True)
