import { Component, inject } from '@angular/core';
import { PostService } from '../../../core/services/post/post-service';
import { Post } from '../../../core/models/post.model';
import { Router } from '@angular/router';

@Component({
  selector: 'app-post-list',
  imports: [],
  templateUrl: './post-list.html',
  styleUrl: './post-list.css'
})
export class PostList {

  posts : Post[] = [];
  
  private readonly postService = inject(PostService);
  private readonly router = inject(Router);

  constructor() {
    this.loadPosts();
  }


  loadPosts() {
    this.postService.getPosts().subscribe({
      next: (data) => {
        this.posts = data;
      },
      error: (error) => {
        console.error('Error fetching posts:', error);
      }
    });
}

  editPost(id: number) {
    this.router.navigate(['/post-details', id]);
  }




}
