import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { PostService } from './post-service';
import { Post } from '../../models/post.model';
import { AddPost } from '../../models/add-post.model';

describe('PostService', () => {
  let service: PostService;              
  let httpMock: HttpTestingController;   

  // 🔹 beforeEach : configuration avant chaque test
  // Chaque test est isolé, donc on réinitialise le module Angular pour éviter les interférences
  beforeEach(() => {
    // ⚙️ TestBed.configureTestingModule permet de simuler un module Angular complet
    // Ici on importe HttpClientTestingModule pour éviter de faire de vraies requêtes HTTP
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule], // Module spécial pour tester HttpClient
      providers: [PostService]            // Fournit le service à tester
    });

    // 🔹 Injection des dépendances
    // TestBed.inject permet de récupérer une instance du service comme Angular le ferait
    service = TestBed.inject(PostService);
    httpMock = TestBed.inject(HttpTestingController); // Permet de contrôler et simuler les requêtes HTTP
  });

  // 🔹 afterEach : vérification post-test
  // Vérifie qu’aucune requête HTTP n’est restée “en attente” à la fin du test
  afterEach(() => {
    httpMock.verify();
  });

  // ===============================
  // 🟢 Test basique : le service existe
  // ===============================
  it('should be created', () => {
    // Vérifie que le service a bien été instancié par Angular
    expect(service).toBeTruthy();
  });

  // ===============================
  // 🟢 Test : GET tous les posts
  // ===============================
  it('should fetch all posts', () => {
    // ⚠️ Mock : données simulées pour le test
    const mockPosts: Post[] = [
      { id: '1', title: 'Post 1', content: 'Content 1', author: 'Zachary' },
      { id: '2', title: 'Post 2', content: 'Content 2', author: 'Zachary' }
    ];

    // Appel de la méthode du service qui retourne un Observable
    // 🔹 subscribe : permet de récupérer les valeurs émises par l’Observable
    service.getPosts().subscribe(posts => {
      // Vérifications : on teste le comportement attendu
      expect(posts.length).toBe(2);     
      expect(posts).toEqual(mockPosts); 
    });

    // 🔹 Simulation de la requête HTTP
    const req = httpMock.expectOne('http://localhost:3000/posts'); // Vérifie que l’URL est correcte
    expect(req.request.method).toBe('GET');                        // Vérifie le type de requête

    // 🔹 flush : envoie la réponse simulée pour l’Observable
    req.flush(mockPosts);
  });

  // ❌ Test : gestion des erreurs sur GET
  it('should handle error when fetching posts', () => {
    service.getPosts().subscribe({
      next: () => fail('Expected error, not posts'), // Échec si la requête réussit
      error: (error) => {
        expect(error.status).toBe(500); // Vérifie que l’erreur est correctement propagée
      }
    });

    const req = httpMock.expectOne('http://localhost:3000/posts');
    // flush avec un statut 500 pour simuler une erreur serveur
    req.flush(null, { status: 500, statusText: 'Server Error' });
  });

  // ===============================
  // 🟢 Test : GET par ID
  // ===============================
  it('should fetch a post by ID', () => {
    const mockPost: Post = { id: '1', title: 'Post 1', content: 'Content 1', author: 'Zachary' };

    service.getPostById('1').subscribe(post => {
      // Vérifie que le post retourné correspond au mock
      expect(post).toEqual(mockPost);
    });

    const req = httpMock.expectOne('http://localhost:3000/posts/1');
    expect(req.request.method).toBe('GET');
    req.flush(mockPost);
  });

  it('should handle error when fetching post by ID', () => {
    service.getPostById('1').subscribe({
      next: () => fail('Expected error'),
      error: (error) => {
        expect(error.status).toBe(404); // 404 : post non trouvé
      }
    });

    const req = httpMock.expectOne('http://localhost:3000/posts/1');
    req.flush(null, { status: 404, statusText: 'Not Found' });
  });

  // ===============================
  // 🟢 Test : POST (ajout d’un post)
  // ===============================
  it('should add a new post', () => {
    const input: AddPost = { title: 'New Post', content: 'New Content', author: 'Zachary' };
    const mockResponse: Post = { ...input, id: '1234' };

    service.addPost(input).subscribe(post => {
      // Vérifie que l’objet retourné contient bien les bonnes valeurs
      expect(post.title).toBe('New Post');
      expect(post.id).toBeDefined(); // L’ID est généré par le backend
    });

    const req = httpMock.expectOne('http://localhost:3000/posts');
    expect(req.request.method).toBe('POST');
    req.flush(mockResponse); // Simulation de la réponse serveur
  });

  it('should handle error when adding post', () => {
    const input: AddPost = { title: 'New Post', content: 'New Content', author: 'Zachary' };

    service.addPost(input).subscribe({
      next: () => fail('Expected error'),
      error: (error) => {
        expect(error.status).toBe(400); // 400 : mauvaise requête
      }
    });

    const req = httpMock.expectOne('http://localhost:3000/posts');
    req.flush(null, { status: 400, statusText: 'Bad Request' });
  });

  // ===============================
  // 🟢 Test : PUT (mise à jour)
  // ===============================
  it('should update a post', () => {
    const update: Post = { id: '1', title: 'Updated', content: 'Updated content', author: 'Zachary' };

    service.updatePost('1', update).subscribe(post => {
      expect(post.title).toBe('Updated'); // Vérifie que le contenu a été mis à jour
    });

    const req = httpMock.expectOne('http://localhost:3000/posts/1');
    expect(req.request.method).toBe('PUT');
    req.flush(update);
  });

  it('should handle error when updating post', () => {
    const update: Post = { id: '1', title: 'Updated', content: 'Updated content', author: 'Zachary' };

    service.updatePost('1', update).subscribe({
      next: () => fail('Expected error'),
      error: (error) => {
        expect(error.status).toBe(403); // 403 : interdiction d’accès
      }
    });

    const req = httpMock.expectOne('http://localhost:3000/posts/1');
    req.flush(null, { status: 403, statusText: 'Forbidden' });
  });

  // ===============================
  // 🟢 Test : DELETE (suppression)
  // ===============================
  it('should delete a post', () => {
    service.deletePost('1').subscribe(response => {
      // DELETE retourne souvent null / vide
      expect(response).toBeNull();
    });

    const req = httpMock.expectOne('http://localhost:3000/posts/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null); // Simulation de la réponse
  });

  it('should handle error when deleting post', () => {
    service.deletePost('1').subscribe({
      next: () => fail('Expected error'),
      error: (error) => {
        expect(error.status).toBe(500); // 500 : erreur serveur
      }
    });

    const req = httpMock.expectOne('http://localhost:3000/posts/1');
    req.flush(null, { status: 500, statusText: 'Server Error' });
  });

  // ===============================
  // 🟢 Test : GET posts par auteur
  // ===============================
  it('should fetch posts by author', () => {
    const mockPosts: Post[] = [
      { id: '1', title: 'Post 1', content: 'Content 1', author: 'Zachary' }
    ];

    service.getPostsByAuthor('Zachary').subscribe(posts => {
      expect(posts.length).toBe(1);
      expect(posts[0].author).toBe('Zachary'); // Vérifie que le filtre fonctionne
    });

    const req = httpMock.expectOne('http://localhost:3000/posts?author=Zachary');
    expect(req.request.method).toBe('GET');
    req.flush(mockPosts);
  });

  it('should handle error when fetching posts by author', () => {
    service.getPostsByAuthor('Zachary').subscribe({
      next: () => fail('Expected error'),
      error: (error) => {
        expect(error.status).toBe(404); // 404 si aucun post trouvé
      }
    });

    const req = httpMock.expectOne('http://localhost:3000/posts?author=Zachary');
    req.flush(null, { status: 404, statusText: 'Not Found' });
  });
});
