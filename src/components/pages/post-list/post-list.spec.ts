import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PostList } from './post-list';
import { PostService } from '../../../core/services/post/post-service';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Post } from '../../../core/models/post.model';

describe('PostList', () => {
  // 🔹 Déclaration des variables utilisées dans les test
  // component : instance du composant à tester
  // fixture : wrapper autour du composant pour interagir avec lui dans les tests
  // postServiceSpy : mock du service PostService pour simuler les appels API
  // routerSpy : mock du Router Angular pour vérifier la navigation
  let component: PostList;
  let fixture: ComponentFixture<PostList>;
  let postServiceSpy: jasmine.SpyObj<PostService>;
  let routerSpy: jasmine.SpyObj<Router>;

  // 🔹 beforeEach : initialisation avant chaque test
  beforeEach(async () => {
    // 🔹 Création de mocks avec Jasmine Spy
    // Spies permettent de simuler des méthodes et de vérifier leur appel
    postServiceSpy = jasmine.createSpyObj('PostService', ['getPosts']);
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    // 🔹 On simule un retour par défaut pour getPosts pour éviter les erreurs dans le constructeur
    postServiceSpy.getPosts.and.returnValue(of([]));

    // 🔹 Configuration du module de test Angular
    // Ici on teste un composant isolé
    await TestBed.configureTestingModule({
      imports: [PostList],
      providers: [
        { provide: PostService, useValue: postServiceSpy }, // injection du spy au lieu du vrai service
        { provide: Router, useValue: routerSpy }           // injection du spy Router
      ]
    }).compileComponents();

    // 🔹 Création de l’instance du composant
    fixture = TestBed.createComponent(PostList);
    component = fixture.componentInstance;
  });

  // ===============================
  // 🟢 Test : création du composant
  // ===============================
  it('should create', () => {
    // Vérifie que le composant a bien été instancié
    expect(component).toBeTruthy();
  });

  // ===============================
  // 🟢 Test : loadPosts récupère les posts depuis le service
  // ===============================
  it('should load posts from the service', () => {
    const mockPosts: Post[] = [
      { id: '1', title: 'Post 1', content: 'Content 1', author: 'Zachary' },
      { id: '2', title: 'Post 2', content: 'Content 2', author: 'Alex' }
    ];

    // 🔹 On simule le retour du service
    postServiceSpy.getPosts.and.returnValue(of(mockPosts));

    // 🔹 Appel de la méthode qui charge les posts
    component.loadPosts();

    // 🔹 Vérifie que le service a été appelé
    expect(postServiceSpy.getPosts).toHaveBeenCalled();

    // 🔹 Vérifie que le composant a bien mis à jour la liste des posts
    expect(component.posts).toEqual(mockPosts);
  });

  // ===============================
  // ❌ Test : gestion des erreurs lors du chargement des posts
  // ===============================
  it('should handle error when loading posts fails', () => {
    const errorResponse = { status: 500, message: 'Server error' };
    spyOn(console, 'error'); // Spy sur console.error pour vérifier l’affichage des erreurs

    // 🔹 Simule une erreur depuis le service
    postServiceSpy.getPosts.and.returnValue(throwError(() => errorResponse));

    component.loadPosts();

    // 🔹 Vérifie que le service a été appelé
    expect(postServiceSpy.getPosts).toHaveBeenCalled();

    // 🔹 Vérifie que l’erreur a bien été loguée
    expect(console.error).toHaveBeenCalledWith('Error fetching posts:', errorResponse);
  });

  // ===============================
  // 🟢 Test : editPost déclenche la navigation vers les détails
  // ===============================
  it('should navigate to post details when editPost is called', () => {
    component.editPost(42);

    // 🔹 Vérifie que Router.navigate a été appelé avec les bons paramètres
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/post-details', 42]);
  });
});
