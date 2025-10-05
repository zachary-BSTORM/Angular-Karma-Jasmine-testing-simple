import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { PostDetails } from './post-details';
import { PostService } from '../../../core/services/post/post-service';
import { ActivatedRoute, Router } from '@angular/router';
import { Post } from '../../../core/models/post.model';

describe('PostDetails', () => {
  let component: PostDetails;
  let fixture: ComponentFixture<PostDetails>;
  let mockPostService: jasmine.SpyObj<PostService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockRoute: Partial<ActivatedRoute>;

  // 🔹 beforeEach : initialisation avant chaque test
  beforeEach(async () => {
    // 🔹 Crée des spies pour simuler les dépendances du composant
    // Spies permettent de vérifier que les méthodes ont été appelées
    mockPostService = jasmine.createSpyObj('PostService', ['getPostById', 'deletePost']);
    mockRouter = jasmine.createSpyObj('Router', ['navigate']);

    // 🔹 Simule ActivatedRoute pour fournir un id de route
    mockRoute = {
      snapshot: { params: { id: '1' } }
    } as unknown as ActivatedRoute;

    // 🔹 Retour par défaut pour getPostById afin d’éviter les erreurs dans le constructeur
    mockPostService.getPostById.and.returnValue(of({
      id: '1',
      title: '',
      content: '',
      author: ''
    }));

    // 🔹 Configuration du module de test Angular
    await TestBed.configureTestingModule({
      imports: [PostDetails],
      providers: [
        { provide: PostService, useValue: mockPostService },
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: mockRoute }
      ]
    }).compileComponents();

    // 🔹 Création de l’instance du composant
    fixture = TestBed.createComponent(PostDetails);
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
  // 🟢 Test : loadPost charge le post depuis le service
  // ===============================
  it('should call loadPost on init', () => {
    const mockPost: Post = { id: "1", title: 'Test', content: 'Content', author: 'Author' };
    mockPostService.getPostById.and.returnValue(of(mockPost));

    component.loadPost();

    // 🔹 Vérifie que getPostById a été appelé avec le bon id
    expect(mockPostService.getPostById).toHaveBeenCalledWith('1');

    // 🔹 Vérifie que le post est bien stocké dans le composant
    expect(component.post).toEqual(mockPost);
  });

  // ===============================
  // ❌ Test : gestion des erreurs lors du loadPost
  // ===============================
  it('should log an error if loadPost fails', () => {
    spyOn(console, 'error'); // spy sur console.error pour vérifier l’affichage des erreurs
    mockPostService.getPostById.and.returnValue(throwError(() => new Error('Error fetching post')));

    component.loadPost();

    // 🔹 Vérifie que l’erreur est loguée correctement
    expect(console.error).toHaveBeenCalledWith('Error fetching post:', jasmine.any(Error));
  });

  // ===============================
  // 🟢 Test : navigation vers la page d’édition
  // ===============================
  it('should navigate to edit page when updatePost() is called', () => {
    component.id = '1';
    component.updatePost();

    // 🔹 Vérifie que Router.navigate est appelé avec le bon chemin
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/post-edit', '1']);
  });

  // ===============================
  // 🟢 Test : suppression d’un post et navigation
  // ===============================
  it('should call deletePost and navigate home on success', () => {
    component.id = '1';
    mockPostService.deletePost.and.returnValue(of({})); // simule le succès de la suppression

    component.deletePost();

    // 🔹 Vérifie que deletePost a été appelé avec le bon id
    expect(mockPostService.deletePost).toHaveBeenCalledWith('1');

    // 🔹 Vérifie que la navigation vers la page d’accueil est déclenchée
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/']);
  });

  // ===============================
  // ❌ Test : gestion des erreurs lors de la suppression
  // ===============================
  it('should log an error if deletePost fails', () => {
    spyOn(console, 'error');
    component.id = '1';
    mockPostService.deletePost.and.returnValue(throwError(() => new Error('Delete failed')));

    component.deletePost();

    // 🔹 Vérifie que l’erreur est loguée correctement
    expect(console.error).toHaveBeenCalledWith('Error deleting post:', jasmine.any(Error));
  });
});
