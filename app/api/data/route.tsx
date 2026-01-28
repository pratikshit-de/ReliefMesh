import { NextResponse } from 'next/server';

// Mock data for testing
const mockInventory = [
  { location: "Andheri East Shelter", item: "Blankets", total_quantity_needed: 150 },
  { location: "Andheri East Shelter", item: "Lentils", total_quantity_needed: 200 },
  { location: "Andheri East Shelter", item: "Mosquito Nets", total_quantity_needed: 100 },
  { location: "Andheri East Shelter", item: "Tents", total_quantity_needed: 50 },
  { location: "Andheri East Shelter", item: "Water", total_quantity_needed: 500 },
  { location: "Connaught Place Zone 4", item: "Blankets", total_quantity_needed: 200 },
  { location: "Connaught Place Zone 4", item: "Food", total_quantity_needed: 300 },
  { location: "Dharavi Slum Camp", item: "Medicine", total_quantity_needed: 100 },
  { location: "Dhiraji Flyover Camp", item: "Tents", total_quantity_needed: 120 },
  { location: "Sector 17 Chandigarh", item: "Water", total_quantity_needed: 400 },
  { location: "Whitefield Community Hall", item: "Blankets", total_quantity_needed: 180 },
];

const mockPriorities = [
  { location: "Andheri East Shelter", critical_alert_count: 6 },
  { location: "Dhiraji Flyover Camp", critical_alert_count: 7 },
  { location: "Whitefield Community Hall", critical_alert_count: 7 },
  { location: "Connaught Place Zone 4", critical_alert_count: 3 },
  { location: "Dharavi Slum Camp", critical_alert_count: 3 },
  { location: "Sector 17 Chandigarh", critical_alert_count: 2 },
];

function parseResponse(data: any) {
  try {
    // Handle cases where response might not have the expected structure
    if (!data || !data.manifest || !data.result) {
      console.error("Invalid response structure:", data);
      return [];
    }

    const columns: string[] = data.manifest.schema.columns.map((c: any) => c.name);

    // Handle empty results
    if (!data.result.data_array || data.result.data_array.length === 0) {
      return [];
    }

    return data.result.data_array.map((row: any[]) => {
      let obj: Record<string, any> = {};
      row.forEach((val, i) => {
        obj[columns[i]] = val;
      });
      return obj;
    });
  } catch (error: any) {
    console.error("Error parsing response:", error);
    throw new Error(`Failed to parse response: ${error.message}`);
  }
}

export async function GET() {
  const token = process.env.DATABRICKS_TOKEN;
  const host = process.env.DATABRICKS_HOST;
  const warehouseId = process.env.DATABRICKS_WAREHOUSE_ID;

  if (!token || !host || !warehouseId) {

    return NextResponse.json({
      inventory: mockInventory,
      priorities: mockPriorities
    });
  }

  try {
    // Fetch inventory data

    const inventoryResponse = await fetch(`https://${host}/api/2.0/sql/statements`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        statement: "SELECT location, item, total_quantity_needed FROM reliefmesh_gold_inventory LIMIT 100",
        warehouse_id: warehouseId,
        wait_timeout: "10s",
        on_wait_timeout: "CANCEL"
      })
    });

    if (!inventoryResponse.ok) {
      console.error(`Databricks inventory query failed: ${inventoryResponse.status}`);
      throw new Error(`Databricks inventory query failed: ${inventoryResponse.status}`);
    }

    const inventoryData = await inventoryResponse.json();

    const inventory = parseResponse(inventoryData);

    // Fetch priorities (critical alerts) data

    const prioritiesResponse = await fetch(`https://${host}/api/2.0/sql/statements`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        statement: "SELECT location, critical_alert_count FROM reliefmesh_gold_priorities ORDER BY critical_alert_count DESC",
        warehouse_id: warehouseId,
        wait_timeout: "10s",
        on_wait_timeout: "CANCEL"
      })
    });

    if (!prioritiesResponse.ok) {
      console.error(`Databricks priorities query failed: ${prioritiesResponse.status}`);
      throw new Error(`Databricks priorities query failed: ${prioritiesResponse.status}`);
    }

    const prioritiesData = await prioritiesResponse.json();

    const priorities = parseResponse(prioritiesData);

    // If both are empty, use mock data
    if (inventory.length === 0 || priorities.length === 0) {

      return NextResponse.json({
        inventory: inventory.length > 0 ? inventory : mockInventory,
        priorities: priorities.length > 0 ? priorities : mockPriorities
      });
    }

    // Combine the data
    return NextResponse.json({
      inventory,
      priorities
    });

  } catch (error: any) {
    console.error("API Error:", error);

    return NextResponse.json({
      inventory: mockInventory,
      priorities: mockPriorities
    });
  }
}