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

const addDetailsToggle = (item, details, id, closedLabel) => {
  details.id = id
  const toggle = document.createElement("button")
  toggle.type = "button"
  toggle.className = "experience-toggle"
  toggle.setAttribute("aria-controls", details.id)
  toggle.setAttribute("aria-expanded", "false")
  toggle.innerHTML = `<span>${closedLabel}</span><ion-icon name="chevron-down-outline"></ion-icon>`
  toggle.addEventListener("click", () => {
    const open = item.classList.toggle("is-open")
    toggle.setAttribute("aria-expanded", String(open))
    toggle.querySelector("span").textContent = open ? "Ver menos" : closedLabel
  })
  details.after(toggle)
}

document.querySelectorAll(".experience-item").forEach((item, i) => {
  const list = item.querySelector(".experience-highlights")
  if (list) addDetailsToggle(item, list, `experience-details-${i}`, "Ver detalhes")
})

document.querySelectorAll(".project-case").forEach((item, i) => {
  const decisions = item.querySelector(".case-decisions")
  if (decisions) addDetailsToggle(item, decisions, `case-details-${i}`, "Ver decisões técnicas")
})

document.querySelectorAll("[data-swipe-track]").forEach((track) => {
  const cards = [...track.children]
  const dots = document.createElement("div")
  dots.className = "swipe-dots"
  const buttons = cards.map((card, i) => {
    const button = document.createElement("button")
    button.type = "button"
    button.setAttribute("aria-label", `Ver ${card.querySelector("h3").textContent} (${i + 1} de ${cards.length})`)
    button.addEventListener("click", () => goTo(i))
    dots.appendChild(button)
    return button
  })
  const wide = window.matchMedia("(min-width: 641px)")
  const isRow = () => wide.matches && track.classList.contains("projects-grid--sites")
  const step = () => cards[1].offsetLeft - cards[0].offsetLeft
  const lastIndex = () => {
    if (!isRow()) return cards.length - 1
    const style = getComputedStyle(track)
    const inner = track.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
    return Math.max(0, cards.length - Math.round((inner + parseFloat(style.columnGap)) / step()))
  }
  const goTo = (i) => {
    const index = Math.max(0, Math.min(lastIndex(), i))
    const card = cards[index]
    const left = isRow() ? index * step() : card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2
    track.scrollTo({ left, behavior: reduceMotion ? "auto" : "smooth" })
  }
  const arrow = (dir, label, icon) => {
    const button = document.createElement("button")
    button.type = "button"
    button.className = `swipe-arrow swipe-arrow--${dir}`
    button.setAttribute("aria-label", label)
    button.innerHTML = `<ion-icon name="${icon}"></ion-icon>`
    return button
  }
  const prev = arrow("prev", "Anterior", "chevron-back-outline")
  const next = arrow("next", "Próximo", "chevron-forward-outline")
  let current = 0
  prev.addEventListener("click", () => goTo(current - 1))
  next.addEventListener("click", () => goTo(current + 1))
  const wrap = document.createElement("div")
  wrap.className = "swipe-wrap"
  track.before(wrap)
  wrap.append(track, prev, next)
  const nav = document.createElement("div")
  nav.className = "swipe-nav"
  nav.append(dots)
  wrap.after(nav)

  const update = () => {
    const center = track.scrollLeft + track.clientWidth / 2
    const last = lastIndex()
    let active = 0
    if (isRow()) active = Math.min(last, Math.round(track.scrollLeft / step()))
    else
      cards.forEach((card, i) => {
        const c = card.offsetLeft + card.offsetWidth / 2
        if (Math.abs(c - center) < Math.abs(cards[active].offsetLeft + cards[active].offsetWidth / 2 - center)) active = i
      })
    buttons.forEach((b, i) => {
      b.hidden = i > last
      b.classList.toggle("is-active", i === active)
      b.setAttribute("aria-current", i === active ? "true" : "false")
    })
    current = active
    prev.disabled = active === 0
    next.disabled = active >= last
  }
  let raf = null
  track.addEventListener("scroll", () => {
    cancelAnimationFrame(raf)
    raf = requestAnimationFrame(update)
  }, { passive: true })
  let lastWidth = window.innerWidth
  window.addEventListener("resize", () => {
    if (window.innerWidth === lastWidth) return
    lastWidth = window.innerWidth
    goTo(current)
    update()
  })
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

  carousel.addEventListener("pointerenter", (e) => {
    if (e.pointerType !== "mouse") return
    hovered = true
    stop()
  })
  carousel.addEventListener("pointerleave", (e) => {
    if (e.pointerType !== "mouse") return
    hovered = false
    start()
  })

  const slidesBox = carousel.querySelector(".preview-slides")
  let touchX = null
  let touchY = null
  let axis = null
  const resetDrag = (animate) => {
    slidesBox.style.transition = animate ? "transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)" : "none"
    slidesBox.style.transform = ""
    touchX = null
    touchY = null
    axis = null
  }
  carousel.addEventListener("touchstart", (e) => {
    if (e.touches.length !== 1 || e.target.closest(".preview-nav")) return
    touchX = e.touches[0].clientX
    touchY = e.touches[0].clientY
    axis = null
    slidesBox.style.transition = "none"
    stop()
  }, { passive: true })
  carousel.addEventListener("touchmove", (e) => {
    if (touchX === null) return
    if (e.touches.length !== 1) {
      resetDrag(true)
      restart()
      return
    }
    const dx = e.touches[0].clientX - touchX
    const dy = e.touches[0].clientY - touchY
    if (!axis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return
      axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y"
    }
    if (axis !== "x") return
    e.preventDefault()
    e.stopPropagation()
    const clamped = Math.max(-90, Math.min(90, dx * 0.35))
    slidesBox.style.transform = `translateX(${clamped}px)`
  }, { passive: false })
  const endTouch = (e) => {
    if (touchX === null) return
    const isHorizontal = axis === "x"
    const dx = e.changedTouches[0].clientX - touchX
    if (e.type === "touchend" && isHorizontal && Math.abs(dx) > 40) {
      const dir = dx < 0 ? 1 : -1
      const offset = Math.max(-90, Math.min(90, dx * 0.35))
      const leaving = slides[current]
      resetDrag(false)
      show(current + dir)
      const entering = slides[current]
      if (!reduceMotion && leaving.animate) {
        const ease = "cubic-bezier(0.22, 1, 0.36, 1)"
        leaving.animate(
          [{ transform: `translateX(${offset}px) scale(1)`, opacity: 1 }, { transform: `translateX(${-dir * 45}%) scale(0.92)`, opacity: 0 }],
          { duration: 520, easing: ease }
        )
        entering.animate(
          [{ transform: `translateX(${dir * 60}%) scale(1.04)`, opacity: 0.4, filter: "blur(4px)" }, { transform: "translateX(0) scale(1)", opacity: 1, filter: "blur(0)" }],
          { duration: 560, easing: ease }
        )
      }
    } else {
      resetDrag(isHorizontal)
    }
    restart()
  }
  carousel.addEventListener("touchend", endTouch)
  carousel.addEventListener("touchcancel", endTouch)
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
  ["#experience h1, #projects h1, #services h1, #hard-skills h1", 0],
  [".experience-item", 120],
  [".projects-group-title", 0],
  [".project-card", 90],
  [".services-intro", 0],
  [".service-card", 110],
  [".process-steps li", 90],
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

const whatsappFloat = document.getElementById("whatsapp-float")
if (whatsappFloat) {
  const updateFloat = () => whatsappFloat.classList.toggle("is-visible", window.scrollY > 500)
  window.addEventListener("scroll", updateFloat, { passive: true })
  updateFloat()
}

if (!reduceMotion) {
  const symbols = ["{ }", "</>", "=>", ";", "( )", "[ ]", "&&", "//", "#", "</>", "{ }", "=>"]
  const layer = document.createElement("div")
  layer.id = "floating-code"
  layer.setAttribute("aria-hidden", "true")
  const small = window.matchMedia("(max-width: 900px)").matches
  const count = small ? 7 : 16
  for (let i = 0; i < count; i++) {
    const s = document.createElement("span")
    const dur = 22 + Math.random() * 20
    s.textContent = symbols[i % symbols.length]
    const span = small ? 70 : 100
    s.style.setProperty("--x", `${(100 - span) / 2 + (i / count) * span + Math.random() * (span / count)}vw`)
    s.style.setProperty("--size", `${(small ? 12 : 14) + Math.random() * (small ? 8 : 14)}px`)
    s.style.setProperty("--dur", `${dur}s`)
    s.style.setProperty("--delay", `${-Math.random() * dur}s`)
    s.style.setProperty("--drift", `${(Math.random() - 0.5) * 120}px`)
    s.style.setProperty("--rot", `${(Math.random() - 0.5) * 90}deg`)
    s.style.setProperty("--alpha", (small ? 0.4 + Math.random() * 0.2 : 0.22 + Math.random() * 0.2).toFixed(2))
    layer.appendChild(s)
  }
  document.body.prepend(layer)
}