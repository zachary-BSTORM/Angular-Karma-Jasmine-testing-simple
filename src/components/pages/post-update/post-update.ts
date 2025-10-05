import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Post } from '../../../core/models/post.model';
import { PostService } from '../../../core/services/post/post-service';
import { Form, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-post-update',
  imports: [
    ReactiveFormsModule,
    FormsModule
  ],
  templateUrl: './post-update.html',
  styleUrl: './post-update.css'
})
export class PostUpdate {

  monForm: FormGroup;

  post: Post | null = null;
  id : string | null = null;

  private readonly postService = inject(PostService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fB = inject(FormBuilder);

constructor() {
  this.id = this.route.snapshot.params['id'];
  this.loadPost();
  this.monForm = this.fB.group({
    title: [''],
    content: [''],
  });
  if(this.post){
    this.monForm.patchValue(this.post)
  }  
}

loadPost() {
  if (this.id) {
    this.postService.getPostById(this.id).subscribe({
      next: (data) => {
        this.post = data;
        this.monForm.patchValue(this.post); // <-- MAJ ici
      },
      error: (error) => {
        console.error('Error fetching post:', error);
      }
    });
  }
  }

updatePost() {
  if (this.id && this.monForm.valid && this.post) {
    const updatedPost: Post = {
      id: this.id,
      title: this.monForm.value.title,
      content: this.monForm.value.content,
      author: this.post.author
    };
    this.postService.updatePost(this.id, updatedPost).subscribe({
      next: (data) => {
        this.router.navigate([`/`]);
      },
      error: (error) => {
        console.error('Error updating post:', error);
      }
    });
  }
}

deletePost() {
  if (this.id) {
    this.postService.deletePost(this.id).subscribe({
      next: () => {
        this.router.navigate(['/']);
      },
      error: (error) => {
        console.error('Error deleting post:', error);
      }
    });
  }
}
}
