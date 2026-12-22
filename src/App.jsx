import { useEffect, useState } from 'react'
import { recipes } from './recipes.js'
import './App.css'

// Отворената рецепта се пази в адреса (#musaka), за да работи
// стрелката назад на браузъра.
function readHash() {
  return window.location.hash.slice(1) || null
}

function setSelectedId(id) {
  window.location.hash = id ?? ''
}

// Любимите се пазят в local storage: само на това устройство, в този браузър.
const FAVORITES_KEY = 'kurs-test-20261221-app:favorites'

function loadFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(FAVORITES_KEY))
    return Array.isArray(saved) ? saved.filter((id) => typeof id === 'string') : []
  } catch {
    return []
  }
}

// Бележките се пазят в local storage: само на това устройство, в този браузър.
const NOTES_KEY = 'kurs-test-20261221-app:notes'

function loadNotes() {
  try {
    const saved = JSON.parse(localStorage.getItem(NOTES_KEY))
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {}
  } catch {
    return {}
  }
}

// Новите рецепти се пазят в local storage: само на това устройство, в този браузър.
const MY_RECIPES_KEY = 'kurs-test-20261221-app:my-recipes'

function loadMyRecipes() {
  try {
    const saved = JSON.parse(localStorage.getItem(MY_RECIPES_KEY))
    return Array.isArray(saved)
      ? saved.filter(
          (r) =>
            r &&
            typeof r.id === 'string' &&
            typeof r.name === 'string' &&
            Array.isArray(r.ingredients) &&
            Array.isArray(r.steps),
        )
      : []
  } catch {
    return []
  }
}

// Един ред в полето е един продукт или една стъпка.
function toLines(text) {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}

function NewRecipeForm({ onSave, onCancel }) {
  const [name, setName] = useState('')
  const [ingredients, setIngredients] = useState('')
  const [steps, setSteps] = useState('')
  const [error, setError] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (!name.trim()) {
      setError('Напиши име на рецептата.')
      return
    }
    onSave({
      id: 'moya-' + Date.now(),
      name: name.trim(),
      ingredients: toLines(ingredients),
      steps: toLines(steps),
    })
  }

  return (
    <main>
      <h1>Нова рецепта</h1>
      <form className="new-recipe" onSubmit={submit}>
        <label htmlFor="new-name">Име</label>
        <input
          id="new-name"
          value={name}
          placeholder="Например: Мусака"
          onChange={(event) => setName(event.target.value)}
        />

        <label htmlFor="new-ingredients">Продукти (по един на ред)</label>
        <textarea
          id="new-ingredients"
          rows={5}
          value={ingredients}
          placeholder={'500 г кайма\n1 кг картофи'}
          onChange={(event) => setIngredients(event.target.value)}
        />

        <label htmlFor="new-steps">Стъпки (по една на ред)</label>
        <textarea
          id="new-steps"
          rows={5}
          value={steps}
          placeholder={'Запържваш лука и каймата.\nНарязваш картофите.'}
          onChange={(event) => setSteps(event.target.value)}
        />

        {error && <p className="error">{error}</p>}

        <div className="form-buttons">
          <button type="submit" className="primary">
            Запази
          </button>
          <button type="button" className="back" onClick={onCancel}>
            Откажи
          </button>
        </div>
      </form>
    </main>
  )
}

function App() {
  const [myRecipes, setMyRecipes] = useState(loadMyRecipes)
  const allRecipes = [...recipes, ...myRecipes]
  const [adding, setAdding] = useState(false)
  const saveRecipe = (recipe) => {
    const next = [...myRecipes, recipe]
    try {
      localStorage.setItem(MY_RECIPES_KEY, JSON.stringify(next))
    } catch {
      // Ако браузърът не позволява запис, рецептата остава до затваряне.
    }
    setMyRecipes(next)
    setAdding(false)
  }
  const [selectedId, setSelected] = useState(readHash)
  const selected = allRecipes.find((recipe) => recipe.id === selectedId)
  const [favorites, setFavorites] = useState(loadFavorites)
  const toggleFavorite = (id) =>
    setFavorites((current) => {
      const next = current.includes(id)
        ? current.filter((f) => f !== id)
        : [...current, id]
      try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(next))
      } catch {
        // Ако браузърът не позволява запис, любимите остават до затваряне.
      }
      return next
    })
  const [notes, setNotes] = useState(loadNotes)
  const changeNote = (id, text) =>
    setNotes((current) => {
      const next = { ...current, [id]: text }
      try {
        localStorage.setItem(NOTES_KEY, JSON.stringify(next))
      } catch {
        // Ако браузърът не позволява запис, бележката остава до затваряне.
      }
      return next
    })
  const [search, setSearch] = useState('')
  const query = search.trim().toLocaleLowerCase('bg')
  const shown = allRecipes.filter((recipe) =>
    recipe.name.toLocaleLowerCase('bg').includes(query),
  )

  useEffect(() => {
    const onHashChange = () => setSelected(readHash())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  if (adding) {
    return <NewRecipeForm onSave={saveRecipe} onCancel={() => setAdding(false)} />
  }

  if (selected) {
    return (
      <main>
        <button type="button" className="back" onClick={() => setSelectedId(null)}>
          ← Всички рецепти
        </button>
        <h1>{selected.name}</h1>

        <h2>Продукти</h2>
        <ul>
          {selected.ingredients.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <h2>Стъпки</h2>
        <ol>
          {selected.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>

        <h2>
          <label htmlFor="note">Моя бележка</label>
        </h2>
        <textarea
          id="note"
          className="note"
          rows={4}
          placeholder="Например: по-малко сол"
          value={notes[selected.id] ?? ''}
          onChange={(event) => changeNote(selected.id, event.target.value)}
        />
      </main>
    )
  }

  return (
    <main>
      <h1>Рецептите на Мария</h1>
      <button type="button" className="primary add" onClick={() => setAdding(true)}>
        + Нова рецепта
      </button>
      <input
        type="search"
        className="search"
        placeholder="Търси рецепта по име"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      {shown.length === 0 && <p className="empty">Няма рецепта с това име.</p>}
      <ul className="recipe-list">
        {shown.map((recipe) => (
          <li key={recipe.id} className="recipe-row">
            <button type="button" onClick={() => setSelectedId(recipe.id)}>
              {recipe.name}
            </button>
            <button
              type="button"
              className={favorites.includes(recipe.id) ? 'heart is-favorite' : 'heart'}
              aria-label={favorites.includes(recipe.id) ? 'Махни от любими' : 'Добави в любими'}
              aria-pressed={favorites.includes(recipe.id)}
              onClick={() => toggleFavorite(recipe.id)}
            >
              {favorites.includes(recipe.id) ? '♥' : '♡'}
            </button>
          </li>
        ))}
      </ul>
    </main>
  )
}

export default App
