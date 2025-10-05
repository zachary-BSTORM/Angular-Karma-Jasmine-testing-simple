import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

describe('App', () => {

  // 🔹 beforeEach : configuration du module Angular pour chaque test
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App], // 🔹 On importe le composant à tester

      // 🔹 Fourniture des dépendances nécessaires
      // Ici Router et ActivatedRoute sont utilisés par le composant
      providers: [
        // 🔹 On simule Router avec un spy pour vérifier les appels à navigate()
        { provide: Router, useValue: { navigate: jasmine.createSpy('navigate') } },

        // 🔹 On simule ActivatedRoute pour fournir des paramètres (vide ici)
        { provide: ActivatedRoute, useValue: { snapshot: { params: {} } } }
      ]
    }).compileComponents(); // 🔹 Compile le composant et ses templates
  });

  // ===============================
  // 🟢 Test : création du composant App
  // ===============================
  it('should create the app', () => {
    const fixture = TestBed.createComponent(App); // 🔹 Crée une instance du composant
    const app = fixture.componentInstance;       // 🔹 Récupère le composant

    // ✅ Vérifie que le composant a bien été créé
    expect(app).toBeTruthy();
  });
});
