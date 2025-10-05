import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PostAdd } from './post-add';
import { PostService } from '../../../core/services/post/post-service';
import { Router } from '@angular/router';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { AddPost } from '../../../core/models/add-post.model';

describe('PostAdd', () => {
  let component: PostAdd;
  let fixture: ComponentFixture<PostAdd>;
  let postServiceSpy: jasmine.SpyObj<PostService>;
  let routerSpy: jasmine.SpyObj<Router>;

  // 🔹 beforeEach : configuration du module et création des instances avant chaque test
  beforeEach(async () => {
    // 🧩 Création des spies pour isoler les dépendances
    postServiceSpy = jasmine.createSpyObj('PostService', ['addPost']);
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    // 🔹 Configuration du TestBed Angular
    await TestBed.configureTestingModule({
      imports: [
        PostAdd, // composant standalone
        ReactiveFormsModule, // pour gérer les Reactive Forms
        FormsModule
      ],
      providers: [
        { provide: PostService, useValue: postServiceSpy }, // injection du spy
        { provide: Router, useValue: routerSpy }           // injection du spy pour Router
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PostAdd);
    component = fixture.componentInstance;

    // 🔹 Déclenche le cycle de détection Angular
    fixture.detectChanges();
  });

  // ===============================
  // 🟢 1. Test : création du composant
  // ===============================
  it('should create', () => {
    // Vérifie que le composant a été instancié
    expect(component).toBeTruthy();

    // Vérifie que le formulaire réactif est créé
    expect(component.newPost).toBeTruthy();
  });

  // ===============================
  // 🟢 2. Test : initialisation du formulaire
  // ===============================
  it('should initialize form with empty values', () => {
    const form = component.newPost;

    // 🔹 Vérifie que les champs du formulaire sont initialisés vides
    expect(form.get('title')?.value).toBe('');
    expect(form.get('content')?.value).toBe('');
    expect(form.get('author')?.value).toBe('');
  });

  // ===============================
  // 🟢 3. Test : ajout d’un post valide
  // ===============================
  it('should call PostService.addPost and navigate when form is valid', () => {
    const mockPost: AddPost = { title: 'Hello', content: 'World', author: 'Zachary' };

    // 🔹 Remplissage manuel du formulaire
    component.newPost.setValue(mockPost);

    // 🔹 Le service renvoie un Observable simulé pour tester sans HTTP réel
    postServiceSpy.addPost.and.returnValue(of({ ...mockPost, id: '1234' }));

    // 🔹 Appel de la méthode à tester
    component.addPost();

    // ✅ Vérifie que addPost a été appelé avec les bonnes valeurs
    expect(postServiceSpy.addPost).toHaveBeenCalledWith(mockPost);

    // ✅ Vérifie que la navigation vers l’accueil est déclenchée
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/']);
  });

  // ===============================
  // ❌ 4. Test : formulaire invalide
  // ===============================
  it('should not call service if form is invalid', () => {
    // 🔹 On vide le formulaire pour le rendre invalide
    component.newPost.patchValue({ title: '', content: '', author: '' });

    component.addPost();

    // 🔹 Vérifie que le service n’a pas été appelé
    expect(postServiceSpy.addPost).not.toHaveBeenCalled();

    // 🔹 Vérifie que la navigation n’a pas eu lieu
    expect(routerSpy.navigate).not.toHaveBeenCalled();
  });

  // ===============================
  // ❌ 5. Test : gestion d’erreur lors de l’ajout
  // ===============================
  it('should handle error when addPost fails', () => {
    const mockPost: AddPost = { title: 'Bad', content: 'Post', author: 'Error' };
    component.newPost.setValue(mockPost);

    const mockError = { status: 500, message: 'Server Error' };

    // 🔹 Spy sur console.error pour tester la gestion d’erreur
    spyOn(console, 'error');

    // 🔹 Le service simule une erreur
    postServiceSpy.addPost.and.returnValue(throwError(() => mockError));

    component.addPost();

    // ✅ Vérifie que le service a été appelé avec les bonnes données
    expect(postServiceSpy.addPost).toHaveBeenCalledWith(mockPost);

    // ✅ Vérifie que l’erreur a été loguée correctement
    expect(console.error).toHaveBeenCalledWith('Error adding post:', mockError);

    // 🔹 Vérifie que la navigation n’a pas eu lieu en cas d’erreur
    expect(routerSpy.navigate).not.toHaveBeenCalled();
  });
});
