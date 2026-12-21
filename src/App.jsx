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

function App() {
  const [selectedId, setSelected] = useState(readHash)
  const selected = recipes.find((recipe) => recipe.id === selectedId)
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
  const [search, setSearch] = useState('')
  const query = search.trim().toLocaleLowerCase('bg')
  const shown = recipes.filter((recipe) =>
    recipe.name.toLocaleLowerCase('bg').includes(query),
  )

  useEffect(() => {
    const onHashChange = () => setSelected(readHash())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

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
      </main>
    )
  }

  return (
    <main>
      <h1>Рецептите на Мария</h1>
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
