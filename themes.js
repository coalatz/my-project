const siteCards = [...document.querySelectorAll(".project-card--site[data-theme]")]

const skinDecorations = {
  trap: `<svg class="skin-bolts" viewBox="0 0 100 200" preserveAspectRatio="none"><path d="M9 0 L3 34 L8 38 L1 76"/><path d="M93 62 L98 96 L92 101 L99 142"/><path d="M96 150 L99 168 L95 172 L98 200"/></svg>`,
  liz:
    `<span class="skin-leaf"></span><span class="skin-leaf"></span><span class="skin-leaf"></span>` +
    [
      ["12%", "6s", "0.6s", "#e7a178"],
      ["38%", "7.5s", "2.4s", "#c89b52"],
      ["64%", "6.8s", "1.4s", "#879978"],
      ["86%", "8s", "3.5s", "#e7a178"],
    ]
      .map(([x, dur, delay, color]) => `<span class="skin-petal" style="--x:${x};--dur:${dur};--d:${delay};--c:${color}"></span>`)
      .join(""),
  zentrix: `<span class="skin-orb"></span><span class="skin-orb"></span>`,
  aurora: `<span class="skin-frame"></span>`,
}

siteCards.forEach((card) => {
  const skin = document.createElement("div")
  skin.className = "site-skin"
  skin.setAttribute("aria-hidden", "true")
  skin.innerHTML = skinDecorations[card.dataset.theme] || ""
  card.prepend(skin)

  const title = card.querySelector("h3")
  const base = document.createElement("span")
  base.className = "title-base"
  base.textContent = title.textContent
  const themed = base.cloneNode(true)
  themed.className = "title-skin"
  themed.setAttribute("aria-hidden", "true")
  title.replaceChildren(base, themed)
})

const loadThemeFonts = () => {
  ;[
    "family=Cormorant+Garamond:wght@700&text=Convite%20Clara%20Liz",
    "family=Geist:wght@700&text=Zentrix%20Code",
    "family=Cormorant+Garamond:ital,wght@1,500&text=Aurora%20Cerimonial",
  ].forEach((query) => {
    const link = document.createElement("link")
    link.rel = "stylesheet"
    link.href = `https://fonts.googleapis.com/css2?${query}&display=swap`
    document.head.appendChild(link)
  })
  document.fonts?.load('1em "Metaluca"')
}

const setOrigin = (card, x, y) => {
  card.style.setProperty("--mx", x)
  card.style.setProperty("--my", y)
}

const touchLayout = window.matchMedia("(hover: none), (pointer: coarse), (max-width: 640px)")
const THEME_DELAY = 200

siteCards.forEach((card) => {
  const followPointer = (e) => {
    const box = card.getBoundingClientRect()
    setOrigin(card, `${e.clientX - box.left}px`, `${e.clientY - box.top}px`)
  }
  card.addEventListener("pointerenter", (e) => {
    if (touchLayout.matches) return
    followPointer(e)
    card.classList.add("is-themed")
  })
  card.addEventListener("pointerleave", (e) => {
    if (touchLayout.matches) return
    followPointer(e)
    if (!card.matches(":focus-within")) card.classList.remove("is-themed")
  })
  card.addEventListener("focusin", (e) => {
    if (touchLayout.matches || !e.target.matches(":focus-visible")) return
    setOrigin(card, "50%", "25%")
    card.classList.add("is-themed")
  })
  card.addEventListener("focusout", (e) => {
    if (touchLayout.matches) return
    if (!card.contains(e.relatedTarget) && !card.matches(":hover")) card.classList.remove("is-themed")
  })
})

if ("IntersectionObserver" in window) {
  const pending = new Map()
  const reset = (card) => {
    clearTimeout(pending.get(card))
    pending.delete(card)
    card.classList.remove("is-themed")
  }
  const observer = new IntersectionObserver(
    (entries) => {
      if (!touchLayout.matches) return
      entries.forEach(({ target, isIntersecting, intersectionRect, boundingClientRect }) => {
        const focused = isIntersecting && intersectionRect.width > boundingClientRect.width * 0.6
        if (!focused) reset(target)
        else if (!pending.has(target)) {
          pending.set(
            target,
            setTimeout(() => {
              setOrigin(target, "50%", "58%")
              target.classList.add("is-themed")
            }, THEME_DELAY)
          )
        }
      })
    },
    { rootMargin: "-15% 0px -15% 0px", threshold: Array.from({ length: 21 }, (_, i) => i / 20) }
  )
  const watch = () => {
    siteCards.forEach((card) => {
      observer.unobserve(card)
      reset(card)
      observer.observe(card)
    })
  }
  touchLayout.addEventListener?.("change", watch)
  watch()
}

const sitesGrid = document.querySelector(".projects-grid--sites")
if (sitesGrid && "IntersectionObserver" in window) {
  const fontObserver = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return
      loadThemeFonts()
      fontObserver.disconnect()
    },
    { rootMargin: "600px" }
  )
  fontObserver.observe(sitesGrid)
} else {
  loadThemeFonts()
}
