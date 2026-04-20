import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { BugListComponent } from './bug-list.component';
import { BugDetailComponent } from './bug-detail.component';
import { BugFormComponent } from './bug-form.component';

const routes: Routes = [
  { path: '', component: BugListComponent },
  { path: 'new', component: BugFormComponent },
  { path: ':id', component: BugDetailComponent },
  { path: ':id/edit', component: BugFormComponent },
];

@NgModule({
  declarations: [BugListComponent, BugDetailComponent, BugFormComponent],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class BugsModule {}
