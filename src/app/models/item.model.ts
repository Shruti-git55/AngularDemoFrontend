import { Label } from './label.model';

export interface ItemLabel {
  itemId: number;
  labelId: number;
  label?: Label;
  item?: Item;
}

export interface Item {
  id: number;
  subject: string;
  description?: string;
  date: string;
  itemLabels?: Label[];
}
