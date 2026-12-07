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

;[
  ["#description h1, #description p", 100],
  ["#experience h1, #projects h1, #hard-skills h1", 0],
  [".experience-item", 120],
  ["#projects-links a", 90],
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
  document.querySelectorAll("#projects-links a").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width - 0.5
      const y = (e.clientY - r.top) / r.height - 0.5
      card.style.setProperty("--ry", `${x * 14}deg`)
      card.style.setProperty("--rx", `${y * -14}deg`)
    })
    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--ry", "0deg")
      card.style.setProperty("--rx", "0deg")
    })
  })
}
