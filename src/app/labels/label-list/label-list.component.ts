import { Component, inject, input, output } from '@angular/core';
import { Label } from '../../models/label.model';
import { LabelService } from '../../services/label.service';
import { LabelFormComponent } from '../label-form/label-form.component';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-label-list',
  imports: [LabelFormComponent],
  providers: [LabelService],
  templateUrl: './label-list.component.html',
  styleUrl: './label-list.component.scss'
})
export class LabelListComponent {

  // Inputs / Outputs
  labels = input<Label[]>([]);
  loadLabels = output<void>();

  // State
  selected: Label = { name: '', color: '#ffcc00' };

  // Services
  labelService = inject(LabelService);
  toastr = inject(ToastrService)

  getLabels() {
    this.loadLabels.emit()
  }

  edit(l: Label) {
    this.selected = { ...l };
  }


  remove(label: Label): void {
    const confirmed = confirm(`Are you sure you want to delete "${label.name}" label?`);
    if (!confirmed) return;

    this.labelService.deleteLabel(label.id!).subscribe({
      next: () => {
        this.toastr.success('Label deleted successfully', 'Success');
        this.getLabels();
      },
      error: (err) => {
        console.error('Delete label error', err);
        this.toastr.error(
          err?.error?.message || 'Failed to delete label',
          'Error'
        );
      }
    });
  }


  onClose(saved: boolean): void {
    if (!saved) return;

    this.getLabels();
    this.resetForm();
  }

  resetForm() {
    this.selected = {
      name: '',
      color: '#ffcc00'
    };
  }

}
