import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PostUpdate } from './post-update';
import { PostService } from '../../../core/services/post/post-service';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { Post } from '../../../core/models/post.model';

describe('PostUpdate', () => {
  let component: PostUpdate;
  let fixture: ComponentFixture<PostUpdate>;
  let mockPostService: jasmine.SpyObj<PostService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockRoute: ActivatedRoute;

  // 🔹 beforeEach : initialisation avant chaque test
  beforeEach(async () => {
    // 🔹 Création de "spies" pour simuler les méthodes du service et du router
    // Jasmine Spy : permet de vérifier que les méthodes sont appelées et de simuler leurs retours
    mockPostService = jasmine.createSpyObj('PostService', [
      'getPostById',
      'updatePost',
      'deletePost'
    ]);
    mockRouter = jasmine.createSpyObj('Router', ['navigate']);
    
    // 🔹 Simule l’ActivatedRoute pour fournir des paramètres à la route
    mockRoute = {
      snapshot: { params: { id: '1' } }
    } as unknown as ActivatedRoute;

    // 🔹 On définit un retour par défaut pour getPostById afin d’éviter les erreurs dans le constructeur
    mockPostService.getPostById.and.returnValue(of({
      id: '1',
      title: '',
      content: '',
      author: ''
    }));

    // 🔹 Configuration du module de test Angular
    // Ici on teste un composant isolé avec ReactiveFormsModule pour gérer les formulaires
    await TestBed.configureTestingModule({
      imports: [PostUpdate, ReactiveFormsModule],
      providers: [
        { provide: PostService, useValue: mockPostService }, // Injection du spy au lieu du vrai service
        { provide: Router, useValue: mockRouter },           // Injection du spy Router
        { provide: ActivatedRoute, useValue: mockRoute },    // Injection du spy ActivatedRoute
        FormBuilder                                         // Injection normale pour construire les formulaires
      ]
    }).compileComponents();

    // 🔹 Création de l’instance du composant
    fixture = TestBed.createComponent(PostUpdate);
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
  // 🟢 Test : loadPost patch le formulaire
  // ===============================
  it('should load post on init and patch form', () => {
    const mockPost: Post = {
      id: "1",
      title: 'Test title',
      content: 'Test content',
      author: 'Author'
    };

    // 🔹 Simule la réponse de getPostById
    mockPostService.getPostById.and.returnValue(of(mockPost));

    // 🔹 Appel de la méthode qui charge le post
    component.loadPost();

    // 🔹 Vérifie que la méthode du service a été appelée avec le bon ID
    expect(mockPostService.getPostById).toHaveBeenCalledWith('1');

    // 🔹 Vérifie que le composant a bien mis à jour la propriété post
    expect(component.post).toEqual(mockPost);

    // 🔹 Vérifie que le formulaire a bien été mis à jour avec les valeurs du post
    expect(component.monForm.value.title).toBe('Test title');
  });

  // ===============================
  // ❌ Test : erreur lors de loadPost
  // ===============================
  it('should log error if loadPost fails', () => {
    spyOn(console, 'error'); // Spy sur console.error pour vérifier que l’erreur est loguée

    // Simule une erreur sur le service
    mockPostService.getPostById.and.returnValue(throwError(() => new Error('Load failed')));

    component.loadPost();

    // Vérifie que l’erreur a bien été loguée
    expect(console.error).toHaveBeenCalledWith('Error fetching post:', jasmine.any(Error));
  });

  // ===============================
  // 🟢 Test : updatePost appelle le service et navigue
  // ===============================
  it('should call updatePost and navigate on success', () => {
    const mockPost: Post = {
      id: "1",
      title: 'Old',
      content: 'Old content',
      author: 'Author'
    };

    component.id = '1';
    component.post = mockPost;

    // 🔹 On modifie le formulaire pour simuler la saisie utilisateur
    component.monForm.setValue({
      title: 'Updated title',
      content: 'Updated content'
    });

    // 🔹 Simule le retour du service updatePost
    mockPostService.updatePost.and.returnValue(of(mockPost));

    component.updatePost();

    // 🔹 Vérifie que le service a été appelé avec les bonnes valeurs
    expect(mockPostService.updatePost).toHaveBeenCalledWith('1', {
      id: '1',
      title: 'Updated title',
      content: 'Updated content',
      author: 'Author'
    });

    // 🔹 Vérifie que le router navigue après mise à jour
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/']);
  });

  // ===============================
  // ❌ Test : erreur lors de updatePost
  // ===============================
  it('should log error if updatePost fails', () => {
    spyOn(console, 'error');

    component.id = '1';
    component.post = {
      id: "1",
      title: 'Title',
      content: 'Content',
      author: 'Author'
    };
    component.monForm.setValue({
      title: 'New',
      content: 'New'
    });

    mockPostService.updatePost.and.returnValue(throwError(() => new Error('Update failed')));

    component.updatePost();

    expect(console.error).toHaveBeenCalledWith('Error updating post:', jasmine.any(Error));
  });

  // ===============================
  // 🟢 Test : deletePost appelle le service et navigue
  // ===============================
  it('should call deletePost and navigate home', () => {
    component.id = '1';
    mockPostService.deletePost.and.returnValue(of({}));

    component.deletePost();

    // 🔹 Vérifie que la suppression a été appelée
    expect(mockPostService.deletePost).toHaveBeenCalledWith('1');

    // 🔹 Vérifie que le router navigue après suppression
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/']);
  });

  // ===============================
  // ❌ Test : erreur lors de deletePost
  // ===============================
  it('should log error if deletePost fails', () => {
    spyOn(console, 'error');
    component.id = '1';

    mockPostService.deletePost.and.returnValue(throwError(() => new Error('Delete failed')));

    component.deletePost();

    expect(console.error).toHaveBeenCalledWith('Error deleting post:', jasmine.any(Error));
  });
});
