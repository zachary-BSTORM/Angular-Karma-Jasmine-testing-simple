import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Post } from '../../../core/models/post.model';
import { PostService } from '../../../core/services/post/post-service';

@Component({
  selector: 'app-post-details',
  imports: [],
  templateUrl: './post-details.html',
  styleUrl: './post-details.css'
})
export class PostDetails {

  post: Post | null = null;
  id : string | null = null;

  private readonly postService = inject(PostService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

constructor() {
  this.id = this.route.snapshot.params['id'];
  this.loadPost();
}

loadPost() {
  if (this.id) {
    this.postService.getPostById(this.id).subscribe({
      next: (data) => {
        this.post = data;
      },
      error: (error) => {
        console.error('Error fetching post:', error);
      }
    });
  }
}

updatePost() {
  this.router.navigate(['/post-edit', this.id]);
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
