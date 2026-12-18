document.addEventListener('DOMContentLoaded', function () {
  var slideOpeners = document.querySelectorAll('.js-open-slide')
  var slideClosers = document.querySelectorAll('.js-close-slide')

  slideOpeners.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var targetId = this.getAttribute('data-target')
      var panel = document.getElementById(targetId)
      if (panel) panel.classList.add('is-active')
    })
  })

  slideClosers.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var panel = this.closest('.mobile-panel-slide')
      if (panel) panel.classList.remove('is-active')
    })
  })

  var accordionToggles = document.querySelectorAll('.js-toggle-accordion')

  accordionToggles.forEach(function (toggle) {
    toggle.addEventListener('click', function () {
      var content = this.nextElementSibling

      if (content) {
        toggle.classList.toggle('is-visible')
        content.classList.toggle('is-open')
      }
    })
  })
})
