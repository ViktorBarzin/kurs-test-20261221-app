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

function App() {
  const [selectedId, setSelected] = useState(readHash)
  const selected = recipes.find((recipe) => recipe.id === selectedId)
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
          <li key={recipe.id}>
            <button type="button" onClick={() => setSelectedId(recipe.id)}>
              {recipe.name}
            </button>
          </li>
        ))}
      </ul>
    </main>
  )
}

export default App
