async function renderToPngDataUrl(element) {
  const { toPng } = await import('html-to-image')
  return toPng(element, {
    cacheBust: true,
    pixelRatio: 2,
    backgroundColor: '#ffffff',
  })
}

export async function downloadElementAsPng(element, filename) {
  const dataUrl = await renderToPngDataUrl(element)
  const link = document.createElement('a')
  link.download = filename.endsWith('.png') ? filename : `${filename}.png`
  link.href = dataUrl
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export async function shareElementAsPng(element, filename, title) {
  const dataUrl = await renderToPngDataUrl(element)
  const res = await fetch(dataUrl)
  const blob = await res.blob()
  const safeName = filename.endsWith('.png') ? filename : `${filename}.png`
  const file = new File([blob], safeName, { type: 'image/png' })

  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    await navigator.share({
      title,
      files: [file],
    })
    return 'shared'
  }

  const link = document.createElement('a')
  link.download = safeName
  link.href = dataUrl
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  return 'downloaded'
}

export async function downloadElementAsPdf(element, filename) {
  const [dataUrl, { jsPDF }] = await Promise.all([
    renderToPngDataUrl(element),
    import('jspdf'),
  ])
  const img = new Image()
  await new Promise((resolve, reject) => {
    img.onload = resolve
    img.onerror = reject
    img.src = dataUrl
  })

  const orientation = img.width > img.height ? 'landscape' : 'portrait'
  const pdf = new jsPDF({ orientation, unit: 'mm', format: 'a4' })

  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()
  const margin = 10
  const maxWidth = pageWidth - margin * 2
  const maxHeight = pageHeight - margin * 2

  const ratio = Math.min(maxWidth / img.width, maxHeight / img.height)
  const drawWidth = img.width * ratio
  const drawHeight = img.height * ratio
  const offsetX = (pageWidth - drawWidth) / 2
  const offsetY = margin

  pdf.addImage(dataUrl, 'PNG', offsetX, offsetY, drawWidth, drawHeight)
  pdf.save(filename.endsWith('.pdf') ? filename : `${filename}.pdf`)
}
