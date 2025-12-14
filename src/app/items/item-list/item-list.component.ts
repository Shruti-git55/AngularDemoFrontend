import { Component, OnChanges, OnInit, SimpleChanges, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AgGridAngular, AgGridModule } from 'ag-grid-angular';
import { ColDef, GridApi, GridOptions } from 'ag-grid-community';
import { ToastrService } from 'ngx-toastr';

import { Item } from '../../models/item.model';
import { Label } from '../../models/label.model';
import { ItemService } from '../../services/item.service';
import { LabelService } from '../../services/label.service';
import { LabelColComponent } from '../label-col/label-col.component';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-item-list',
  standalone: true,
  templateUrl: './item-list.component.html',
  styleUrl: './item-list.component.scss',
  imports: [FormsModule, AgGridAngular, AgGridModule],
  providers: [DatePipe]
})
export class ItemListComponent implements OnInit, OnChanges {

  /* -------------------- State -------------------- */

  labels = input<Label[]>([]);
  hasRowSelection = signal(false);
  isLabelFilterApplied = signal(false);
  datePipe = inject(DatePipe)

  /* -------------------- Grid -------------------- */

  columnDefs: ColDef[] = [
    { headerName: 'Subject', field: 'subject', filter: true },
    { headerName: 'Description', field: 'description', filter: true },
    // { headerName: 'ID', field: 'id', filter: true },
    {
      headerName: 'Date',
      field: 'date',
      filter: 'agDateColumnFilter',
      valueFormatter: (params): string => {
        const formatted = this.datePipe.transform(params.value, 'yyyy-MM-dd');
        return formatted ? formatted : '';
      }
    },
    {
      headerName: 'Labels',
      field: 'itemLabels',
      cellRenderer: LabelColComponent,
      cellRendererParams: {
        labels: this.labels(),
      },
      autoHeight: true
    }
  ];

  gridOptions: GridOptions = {
    rowSelection: {
      mode: 'multiRow',
      headerCheckbox: true,
      checkboxes: true
    },
    animateRows: false,
    enableCellChangeFlash: false,
    onSelectionChanged: () => {
      this.hasRowSelection.set(
        (this.gridApi?.getSelectedRows().length ?? 0) > 0
      );
    }
  };

  private gridApi!: GridApi;
  rowData: Item[] = [];

  /* -------------------- Services -------------------- */

  private itemService = inject(ItemService);
  private labelService = inject(LabelService);
  private toastr = inject(ToastrService);

  /* -------------------- Lifecycle -------------------- */

  ngOnInit(): void {
    /** 🔹 ONE API CALL ONLY */
    this.itemService.loadItems().subscribe({
      error: err => this.handleError(err)
    });

    /** 🔹 React to service state */
    this.itemService.items.subscribe(items => {
      this.rowData = items;
      this.gridApi?.deselectAll();
      this.hasRowSelection.set(false);
    });

    /** 🔹 Refresh after label assignment */
    this.labelService.addLabel$.subscribe((res: any) => {
      if (!res.payload || !this.gridApi) return;

      const { itemIds, labelId } = res.payload;

      const label = this.labels().find(l => l.id === labelId);
      if (!label) return;

      const itemsToUpdate: any[] = [];

      this.gridApi.forEachNode((rowNode) => {
        const data = rowNode.data;
        if (!data || !itemIds.includes(data.id)) return;

        const existingLabels = data.itemLabels ?? [];

        if (res.action === 'assign') {
          const alreadyAssigned = existingLabels.some(
            (l: any) => l.id === labelId
          );

          if (!alreadyAssigned) {
            data.itemLabels = [...existingLabels, label];
            itemsToUpdate.push(data);
          }
        }

        if (res.action === 'remove') {
          const updatedLabels = existingLabels.filter(
            (l: any) => l.id !== labelId
          );

          if (updatedLabels.length !== existingLabels.length) {
            data.itemLabels = updatedLabels;
            itemsToUpdate.push(data);
          }
        }
      });

      if (itemsToUpdate.length) {
        this.gridApi.applyTransaction({ update: itemsToUpdate });
      }

      this.isLabelFilterApplied.set(false);
    });

  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['labels'] && this.gridApi) {

      const updatedColumnDefs: ColDef[] = this.columnDefs.map(col =>
        col.field === 'itemLabels'
          ? {
            ...col,
            cellRendererParams: {
              labels: this.labels()
            }
          }
          : col
      );

      this.gridApi.setGridOption('columnDefs', updatedColumnDefs);
    }
  }


  /* -------------------- Grid -------------------- */

  onGridReady(params: any): void {
    this.gridApi = params.api;
    this.gridApi.sizeColumnsToFit();
  }

  /* -------------------- Filters -------------------- */

  filterByLabel(label: Label): void {
    if (!label.id) return;

    this.itemService.filterByLabel(label.id);
    this.isLabelFilterApplied.set(true);
  }

  clearFilter(): void {
    this.itemService.reset();
    this.isLabelFilterApplied.set(false);
    this.toastr.info('Filter cleared!', 'Filter Reset');
  }

  /* -------------------- Selection -------------------- */

  getSelectedItems(): Item[] {
    return this.gridApi.getSelectedRows();
  }

  /* -------------------- Label Actions -------------------- */

  assignLabelToSelected(label: Label): void {
    if (!label.id) return;

    const itemIds = this.getSelectedItems().map(i => i.id);

    if (!itemIds.length) {
      this.toastr.warning('Select at least one item');
      return;
    }

    this.labelService.assign({ labelId: label.id, itemIds }).subscribe({
      next: () => this.itemService.loadItems().subscribe(),
      error: err => this.handleError(err)
    });
  }

  removeLabelFromSelected(label: Label): void {
    if (!label.id) return;

    const itemIds = this.getSelectedItems().map(i => i.id);
    if (!itemIds.length) return;

    this.labelService.remove({ labelId: label.id, itemIds }).subscribe({
      next: () => this.itemService.loadItems().subscribe(),
      error: err => this.handleError(err)
    });
  }

  /* -------------------- Helpers -------------------- */

  private handleError(error: any): void {
    this.gridApi?.deselectAll();
    this.hasRowSelection.set(false);
    this.toastr.error(error?.error || 'Something went wrong');
  }
}
