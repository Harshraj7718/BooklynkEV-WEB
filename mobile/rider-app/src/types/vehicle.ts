/** Mirrors VehiclePublic (backend/app/modules/riders/schemas.py) exactly — deliberately excludes investor-facing fields (price, status, owner). */
export interface Vehicle {
  id: string;
  asset_code: string;
  model_name: string;
  registration_number: string | null;
}
