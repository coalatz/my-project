document.documentElement.classList.add("js")

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

const nameTitle = document.querySelector("#left-column h1")
const fullName = nameTitle.textContent.trim()
nameTitle.setAttribute("aria-label", fullName)
if (!reduceMotion) {
  nameTitle.textContent = ""
  nameTitle.classList.add("typing")
  let n = 0
  const typeName = () => {
    nameTitle.textContent = fullName.slice(0, ++n)
    if (n < fullName.length) setTimeout(typeName, 70 + Math.random() * 70)
    else nameTitle.classList.remove("typing")
  }
  setTimeout(typeName, 600)
}

const icons = document.getElementById("icons")
const items = [...icons.querySelectorAll(".skill-item")]
const makeClone = (item) => {
  const clone = item.cloneNode(true)
  clone.classList.add("clone")
  clone.setAttribute("aria-hidden", "true")
  return clone
}
const trackA = document.createElement("div")
trackA.className = "marquee-track"
items.forEach((item) => trackA.appendChild(item))
items.forEach((item) => trackA.appendChild(makeClone(item)))
const trackB = document.createElement("div")
trackB.className = "marquee-track reverse"
trackB.setAttribute("aria-hidden", "true")
const reversed = [...items].reverse()
reversed.forEach((item) => trackB.appendChild(makeClone(item)))
reversed.forEach((item) => trackB.appendChild(makeClone(item)))
icons.append(trackA, trackB)

document.querySelectorAll(".experience-item").forEach((item, i) => {
  const list = item.querySelector(".experience-highlights")
  if (!list) return
  list.id = `experience-details-${i}`
  const toggle = document.createElement("button")
  toggle.type = "button"
  toggle.className = "experience-toggle"
  toggle.setAttribute("aria-controls", list.id)
  toggle.setAttribute("aria-expanded", "false")
  toggle.innerHTML = '<span>Ver detalhes</span><ion-icon name="chevron-down-outline"></ion-icon>'
  toggle.addEventListener("click", () => {
    const open = item.classList.toggle("is-open")
    toggle.setAttribute("aria-expanded", String(open))
    toggle.querySelector("span").textContent = open ? "Ver menos" : "Ver detalhes"
  })
  list.after(toggle)
})

document.querySelectorAll("[data-swipe-track]").forEach((track) => {
  const cards = [...track.children]
  const dots = document.createElement("div")
  dots.className = "swipe-dots"
  const buttons = cards.map((card, i) => {
    const button = document.createElement("button")
    button.type = "button"
    button.setAttribute("aria-label", `Ver ${card.querySelector("h3").textContent} (${i + 1} de ${cards.length})`)
    button.addEventListener("click", () => {
      track.scrollTo({ left: card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2, behavior: reduceMotion ? "auto" : "smooth" })
    })
    dots.appendChild(button)
    return button
  })
  track.after(dots)

  const update = () => {
    const center = track.scrollLeft + track.clientWidth / 2
    let active = 0
    cards.forEach((card, i) => {
      const c = card.offsetLeft + card.offsetWidth / 2
      if (Math.abs(c - center) < Math.abs(cards[active].offsetLeft + cards[active].offsetWidth / 2 - center)) active = i
    })
    buttons.forEach((b, i) => {
      b.classList.toggle("is-active", i === active)
      b.setAttribute("aria-current", i === active ? "true" : "false")
    })
  }
  let raf = null
  track.addEventListener("scroll", () => {
    cancelAnimationFrame(raf)
    raf = requestAnimationFrame(update)
  }, { passive: true })
  window.addEventListener("resize", update)
  update()
})

document.querySelectorAll("[data-carousel]").forEach((carousel, index) => {
  const slides = [...carousel.querySelectorAll(".preview-slides img")]
  const nav = carousel.querySelector(".preview-nav")
  const name = carousel.closest(".project-card").querySelector("h3").textContent
  let current = 0
  let timer = null
  let visible = false
  let hovered = false

  const dots = slides.map((_, i) => {
    const dot = document.createElement("button")
    dot.type = "button"
    dot.setAttribute("aria-label", `${name}: imagem ${i + 1} de ${slides.length}`)
    dot.addEventListener("click", () => {
      show(i)
      restart()
    })
    nav.appendChild(dot)
    return dot
  })

  const show = (i) => {
    current = (i + slides.length) % slides.length
    slides.forEach((img, n) => img.classList.toggle("is-active", n === current))
    dots.forEach((dot, n) => {
      dot.classList.toggle("is-active", n === current)
      dot.setAttribute("aria-current", n === current ? "true" : "false")
    })
  }

  const stop = () => {
    clearInterval(timer)
    timer = null
  }
  const start = () => {
    if (reduceMotion || timer || !visible || hovered) return
    timer = setInterval(() => show(current + 1), 3200)
  }
  const restart = () => {
    stop()
    start()
  }

  carousel.addEventListener("pointerenter", () => {
    hovered = true
    stop()
  })
  carousel.addEventListener("pointerleave", () => {
    hovered = false
    start()
  })

  const outerTrack = carousel.closest("[data-swipe-track]")
  const outerScrolls = () => outerTrack && outerTrack.scrollWidth > outerTrack.clientWidth + 4

  let touchX = null
  carousel.addEventListener("touchstart", (e) => (touchX = outerScrolls() ? null : e.touches[0].clientX), { passive: true })
  carousel.addEventListener("touchend", (e) => {
    if (touchX === null) return
    const dx = e.changedTouches[0].clientX - touchX
    if (Math.abs(dx) > 40) {
      show(current + (dx < 0 ? 1 : -1))
      restart()
    }
    touchX = null
  })

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (visible) setTimeout(start, index * 900)
        else stop()
      },
      { threshold: 0.4 }
    ).observe(carousel)
  }

  show(0)
})

;[
  ["#description h1, #description p", 100],
  ["#experience h1, #projects h1, #hard-skills h1", 0],
  [".experience-item", 120],
  [".projects-group-title", 0],
  [".project-card", 90],
  ["#icons", 0],
  ["hr", 0],
].forEach(([selector, step]) => {
  document.querySelectorAll(selector).forEach((el, i) => {
    el.classList.add("reveal")
    el.style.setProperty("--delay", `${i * step}ms`)
  })
})

if ("IntersectionObserver" in window && !reduceMotion) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible")
          observer.unobserve(entry.target)
        }
      })
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  )
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el))
} else {
  document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"))
}

if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
  document.querySelectorAll(".project-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width - 0.5
      const y = (e.clientY - r.top) / r.height - 0.5
      card.style.setProperty("--ry", `${x * 6}deg`)
      card.style.setProperty("--rx", `${y * -6}deg`)
    })
    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--ry", "0deg")
      card.style.setProperty("--rx", "0deg")
    })
  })
}
