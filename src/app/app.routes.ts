import { Routes } from '@angular/router';
import { PostList } from '../components/pages/post-list/post-list';
import { PostAdd } from '../components/pages/post-add/post-add';
import { PostDetails } from '../components/pages/post-details/post-details';
import { PostUpdate } from '../components/pages/post-update/post-update';

export const routes: Routes = [
    { path: '', component: PostList },
    { path: 'post-add', component: PostAdd },
    { path: 'post-details/:id', component: PostDetails },
    { path: 'post-edit/:id', component: PostUpdate },

];
