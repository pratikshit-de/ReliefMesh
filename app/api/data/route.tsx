import { NextResponse } from 'next/server';

export async function GET() {
  const token = process.env.DATABRICKS_TOKEN;
  const host = process.env.DATABRICKS_HOST;
  const warehouseId = process.env.DATABRICKS_WAREHOUSE_ID;

  if (!token || !host || !warehouseId) {
    return NextResponse.json({ error: "Missing keys" }, { status: 500 });
  }

  const query = "SELECT * FROM reliefmesh_gold_inventory LIMIT 100";

  try {
    const response = await fetch(`https://${host}/api/2.0/sql/statements`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        statement: query,
        warehouse_id: warehouseId,
        wait_timeout: "10s",
        on_wait_timeout: "CANCEL"
      })
    });

    const data = await response.json();
    
    // Type definitions to fix the "any" errors
    const columns: string[] = data.manifest.schema.columns.map((c: any) => c.name);
    
    const cleanData = data.result.data_array.map((row: any[]) => {
      // Define obj as a Record so we can add dynamic keys
      let obj: Record<string, any> = {};
      row.forEach((val, i) => {
        obj[columns[i]] = val;
      });
      return obj;
    });

    return NextResponse.json(cleanData);

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}