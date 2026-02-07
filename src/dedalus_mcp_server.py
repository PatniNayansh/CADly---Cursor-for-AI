"""Dedalus-hosted MCP Server for CADly DFM Analysis.

This MCP server wraps the Fusion 360 geometry API and DFM analysis engine
as tools that can be deployed on Dedalus Labs infrastructure. When hosted,
any Dedalus agent can call these tools to analyze CAD models.

Deploy: Push to GitHub → Connect to Dedalus → 3-click deploy.
Local:  python -m src.dedalus_mcp_server
"""

import asyncio
import json
import logging
from typing import Optional

logger = logging.getLogger(__name__)

# Lazy import — dedalus_mcp may not be installed
try:
    from dedalus_mcp import MCPServer, tool
except ImportError:
    logger.warning("dedalus-mcp not installed — MCP server hosting unavailable")
    MCPServer = None
    tool = lambda **kwargs: lambda f: f  # no-op decorator


# ---- MCP Tool Definitions ----
# Each tool maps to a Fusion 360 geometry operation or DFM analysis step.
# Dedalus agents call these tools during analysis workflows.


@tool(description="Get body properties (volume, area, bounding box) from the active Fusion 360 design")
def get_body_properties() -> dict:
    """Query Fusion 360 for body geometry metadata.

    Returns:
        Dict with bodies array containing volume_cm3, area_cm2, bounding_box, name.
    """
    import requests
    from src.config import FUSION_BASE_URL
    resp = requests.get(f"{FUSION_BASE_URL}/get_body_properties", timeout=20)
    resp.raise_for_status()
    return resp.json()


@tool(description="Analyze wall thicknesses in the current CAD model")
def analyze_walls() -> dict:
    """Detect all walls and their thicknesses from opposite face pairs.

    Returns:
        Dict with walls array containing thickness_mm, face_index pairs, centroids.
    """
    import requests
    from src.config import FUSION_BASE_URL
    resp = requests.get(f"{FUSION_BASE_URL}/analyze_walls", timeout=20)
    resp.raise_for_status()
    return resp.json()


@tool(description="Analyze holes (diameter, depth, depth-to-diameter ratio) in the CAD model")
def analyze_holes() -> dict:
    """Detect all holes and their geometry from sketch circles.

    Returns:
        Dict with holes array containing diameter_mm, depth_mm, depth_to_diameter_ratio.
    """
    import requests
    from src.config import FUSION_BASE_URL
    resp = requests.get(f"{FUSION_BASE_URL}/analyze_holes", timeout=20)
    resp.raise_for_status()
    return resp.json()


@tool(description="Get edge information (type, radius, concavity) for corner analysis")
def get_edges_info() -> dict:
    """Query all edges in the active body for corner radius analysis.

    Returns:
        Dict with edges array containing index, type, radius_cm, is_concave.
    """
    import requests
    from src.config import FUSION_BASE_URL
    resp = requests.get(f"{FUSION_BASE_URL}/get_edges_info", timeout=20)
    resp.raise_for_status()
    return resp.json()


@tool(description="Get face information (normals, types, centroids) for overhang detection")
def get_faces_info() -> dict:
    """Query all faces in the active body for overhang analysis.

    Returns:
        Dict with faces array containing index, type, normal, centroid.
    """
    import requests
    from src.config import FUSION_BASE_URL
    resp = requests.get(f"{FUSION_BASE_URL}/get_faces_info", timeout=20)
    resp.raise_for_status()
    return resp.json()


@tool(description="Run full DFM analysis and return all violations with severity and fix suggestions")
def run_dfm_analysis(
    manufacturing_process: str = "all",
) -> dict:
    """Run complete DFM violation detection against the active Fusion 360 part.

    Args:
        manufacturing_process: Target process - "all", "fdm", "sla", "cnc", or "injection_molding".

    Returns:
        Dict with violations list, violation counts, manufacturability status, and cost estimates.
    """
    import requests
    resp = requests.post(
        "http://localhost:3000/api/analyze",
        json={"process": manufacturing_process},
        timeout=30,
    )
    resp.raise_for_status()
    return resp.json()


@tool(description="Apply an auto-fix to a specific DFM violation in the CAD model")
def apply_dfm_fix(
    rule_id: str,
    feature_id: str,
    target_value: float,
    current_value: float,
) -> dict:
    """Apply a geometry fix to resolve a DFM violation.

    Args:
        rule_id: The violation rule ID (e.g., "FDM-001", "CNC-001", "GEN-001").
        feature_id: The feature identifier (e.g., "wall_0_1", "edge_5", "hole_3").
        target_value: The target value to fix to (e.g., 2.0 for min wall thickness).
        current_value: The current measured value.

    Returns:
        Dict with success status, old/new values, and fix description.
    """
    import requests
    resp = requests.post(
        "http://localhost:3000/api/fix",
        json={
            "rule_id": rule_id,
            "feature_id": feature_id,
            "target_value": target_value,
            "current_value": current_value,
        },
        timeout=30,
    )
    resp.raise_for_status()
    return resp.json()


@tool(description="Get manufacturing cost estimates for FDM, SLA, CNC, and Injection Molding")
def get_cost_estimates() -> dict:
    """Estimate manufacturing costs across all supported processes.

    Returns:
        Dict with per-process cost breakdowns (material, time, setup, total) and recommendation.
    """
    import requests
    resp = requests.get("http://localhost:3000/api/cost", timeout=30)
    resp.raise_for_status()
    return resp.json()


@tool(description="Simulate switching manufacturing process (e.g., CNC to FDM) and see impact")
def simulate_process_switch(
    from_process: str,
    to_process: str,
) -> dict:
    """Simulate switching from one manufacturing process to another.

    Args:
        from_process: Current process ("fdm", "sla", "cnc", "injection_molding").
        to_process: Target process ("fdm", "sla", "cnc", "injection_molding").

    Returns:
        Dict with new/removed violations, cost delta, and redesign steps.
    """
    import requests
    resp = requests.post(
        "http://localhost:3000/api/simulate",
        json={"from_process": from_process, "to_process": to_process},
        timeout=30,
    )
    resp.raise_for_status()
    return resp.json()


@tool(description="Get machine recommendations based on part geometry and process")
def get_machine_recommendations(
    manufacturing_process: str = "fdm",
) -> dict:
    """Match the current part to compatible manufacturing machines.

    Args:
        manufacturing_process: Target process ("fdm", "sla", "cnc").

    Returns:
        Dict with ranked machine recommendations including scores and reasons.
    """
    import requests
    resp = requests.get(
        f"http://localhost:3000/api/machines?process={manufacturing_process}",
        timeout=20,
    )
    resp.raise_for_status()
    return resp.json()


@tool(description="Get material recommendations based on part requirements")
def get_material_recommendations(
    manufacturing_process: str = "fdm",
) -> dict:
    """Recommend optimal materials for the current part and process.

    Args:
        manufacturing_process: Target process ("fdm", "sla", "cnc").

    Returns:
        Dict with ranked material recommendations with property scores.
    """
    import requests
    resp = requests.get(
        f"http://localhost:3000/api/materials?process={manufacturing_process}",
        timeout=20,
    )
    resp.raise_for_status()
    return resp.json()


# ---- Server Setup ----

def create_server() -> "MCPServer":
    """Create and configure the CADly MCP server with all tools registered."""
    if MCPServer is None:
        raise RuntimeError("dedalus-mcp package not installed")

    server = MCPServer("cadly-dfm-analyzer")
    server.collect(get_body_properties)
    server.collect(analyze_walls)
    server.collect(analyze_holes)
    server.collect(get_edges_info)
    server.collect(get_faces_info)
    server.collect(run_dfm_analysis)
    server.collect(apply_dfm_fix)
    server.collect(get_cost_estimates)
    server.collect(simulate_process_switch)
    server.collect(get_machine_recommendations)
    server.collect(get_material_recommendations)
    return server


async def main():
    """Launch the MCP server for local development or Dedalus deployment."""
    logging.basicConfig(level=logging.INFO)
    server = create_server()
    logger.info("Starting CADly MCP server on port 8000...")
    await server.serve(host="0.0.0.0", port=8000)


if __name__ == "__main__":
    asyncio.run(main())
