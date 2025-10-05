import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PostService } from '../../../core/services/post/post-service';
import { AddPost } from '../../../core/models/add-post.model';

@Component({
  selector: 'app-post-add',
  imports: [
    ReactiveFormsModule,
    FormsModule
  ],
  templateUrl: './post-add.html',
  styleUrl: './post-add.css'
})
export class PostAdd {

newPost : FormGroup;

private readonly postService = inject(PostService);
private readonly router = inject(Router);
private readonly fb = inject(FormBuilder);

constructor() {
  this.newPost = this.fb.group({
    title: [''],
    content: [''],
    author: ['']
  });
}

addPost() {
  if (this.newPost.valid) {

    const post : AddPost  = this.newPost.value;

    this.postService.addPost(post).subscribe({
      next: () => {
        this.router.navigate(['/']);
      },
      error: (error) => {
        console.error('Error adding post:', error);
      }
    });
  }
}


}
