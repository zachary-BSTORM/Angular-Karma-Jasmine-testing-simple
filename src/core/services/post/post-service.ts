import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Post } from '../../models/post.model';
import { AddPost } from '../../models/add-post.model';

@Injectable({
  providedIn: 'root'
})
export class PostService {
  
  private apiUrl = 'http://localhost:3000/posts';

  private readonly http = inject(HttpClient);

  getPosts() {
    return this.http.get<Post[]>(this.apiUrl);
  }

  getPostById(id: string) {
    return this.http.get<Post>(`${this.apiUrl}/${id}`);
  }

  addPost(post: AddPost) {
    const newPost : Post = {
      ...post,
      id: Math.floor(Math.random() * 10000).toString()
    }
    return this.http.post<Post>(this.apiUrl, newPost);
  }

  updatePost(id: string, post: Post) {
    return this.http.put<Post>(`${this.apiUrl}/${id}`, post);
  }

  deletePost(id: string) {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  getPostsByAuthor(author: string) {
    return this.http.get<Post[]>(`${this.apiUrl}?author=${author}`);
  }


  }
