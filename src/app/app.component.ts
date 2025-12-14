import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { LabelListComponent } from './labels/label-list/label-list.component';
import { ItemListComponent } from './items/item-list/item-list.component';
import { LabelService } from './services/label.service';
import { Label } from './models/label.model';
import { ItemService } from './services/item.service';

@Component({
  selector: 'app-root',
  imports: [FormsModule, ReactiveFormsModule, ItemListComponent, LabelListComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {

  labelService = inject(LabelService);
  labels = signal<Label[]>([]);

  ngOnInit(): void {
    this.getLabels();
  }

  getLabels() {
    this.labelService.getAllLabels().subscribe(r => { this.labels.set(r); });
  }

}
