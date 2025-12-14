import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal
} from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import type { ICellRendererParams, GridApi } from 'ag-grid-community';

import { Item } from '../../models/item.model';
import { Label, AssignRemoveLabel } from '../../models/label.model';
import { LabelService } from '../../services/label.service';

interface CellRendererParams extends ICellRendererParams {
  labels?: Label[];
}

@Component({
  selector: 'app-label-col',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule],
  templateUrl: './label-col.component.html',
  styleUrl: './label-col.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LabelColComponent implements ICellRendererAngularComp {

  labelService = inject(LabelService);

  labels = signal<Label[]>([]);
  currentRowData = signal<Item>({} as Item);

  availableLabels: Label[] = [];
  gridApi!: GridApi;
  gridApiPrams!: CellRendererParams;

  // ---------------- AG Grid Lifecycle ----------------

  agInit(params: CellRendererParams): void {
    this.gridApi = params.api!;
    this.currentRowData.set(params.data!);
    this.availableLabels = params.data?.itemLabels ?? [];
    (params.labels) ? this.loadLabels(params.labels) : this.labels.set([]);
  }

  refresh(params: CellRendererParams): boolean {
    this.currentRowData.set(params.data!);
    this.availableLabels = params.data?.itemLabels ?? [];
    (params.labels) ? this.loadLabels(params.labels) : this.labels.set([]);
    return true;
  }

  private loadLabels(labels: Label[]): void {
    const filteredLabelsArr = labels.filter((label) =>
      !this.availableLabels.some((al) => al.id === label.id)
    );
    this.labels.set(filteredLabelsArr);
  }

  addLabel(label: Label, event: Event): void {
    event.stopPropagation();
    (event.target as HTMLElement)
      .closest('.dropdown-menu')
      ?.classList.remove('show');

    this.updateLabel(label, 'assign');
  }

  removeLabel(event: Event, label: Label): void {
    event.stopPropagation();
    this.updateLabel(label, 'remove');
  }

  private updateLabel(label: Label, action: 'assign' | 'remove'): void {
    if (!label?.id) return;

    const payload: AssignRemoveLabel = {
      itemIds: [this.currentRowData().id],
      labelId: label.id,
    };

    const apiCall =
      action === 'assign'
        ? this.labelService.assign(payload)
        : this.labelService.remove(payload);

    const data = {
      payload: payload,
      action: action
    }

    apiCall.subscribe(() => {
      this.labelService.addLabel$.next(data);
    });
  }

}
