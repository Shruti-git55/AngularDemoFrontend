import { ItemLabel } from "./item.model";

export interface Label {
  id?: number;
  name: string;
  color: string;
  description?: string;
  itemLabels?: ItemLabel[];
}

export interface AssignRemoveLabel {
  itemIds: number[];
  labelId: number;
}
