import { Component, inject, input, output, signal } from '@angular/core';
import { Label } from '../../models/label.model';
import { LabelService } from '../../services/label.service';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-label-form',
  imports: [FormsModule],
  templateUrl: './label-form.component.html',
  styleUrl: './label-form.component.scss'
})
export class LabelFormComponent {

  label = input<Label>({ name: '', color: '' });
  close = output<boolean>();
  working = signal<boolean>(false);
  labelservice = inject(LabelService);
  toastr = inject(ToastrService);

  saveLabel() {
    const label = this.label();

    if (!label || !label.name || !label.color) {
      this.toastr.warning('Please enter name and color', 'Validation');
      return;
    }

    const isEdit = !!label.id;

    this.working.set(true);

    const api$ = isEdit
      ? this.labelservice.updateLabel(label.id!, label)
      : this.labelservice.createLabel(label);

    api$.subscribe({
      next: () => {
        this.toastr.success(
          isEdit ? 'Label updated successfully' : 'Label created successfully',
          'Success'
        );
        this.working.set(false);
        this.close.emit(true);
      },
      error: (err) => {
        console.error(err);
        this.toastr.error('Something went wrong. Please try again.', 'Error');
        this.working.set(false);
      }
    });
  }


  cancel() {
    this.close.emit(true);
  }

}
