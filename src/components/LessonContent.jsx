function safeResourceUrl(value) {
  if (typeof value !== 'string') return null
  if (value.startsWith('/') && !value.startsWith('//')) return value
  if (/^https:\/\//i.test(value)) return value
  return null
}

export default function LessonContent({ content }) {
  if (typeof content === 'string' && content.trim()) return <p>{content}</p>
  if (!Array.isArray(content)) return <p>This lesson is waiting for its content.</p>

  return content.map((block, index) => {
    if (!block || typeof block !== 'object') return null
    const key = block.id || `${block.type || 'block'}-${index}`
    if (block.type === 'heading') return <h2 key={key}>{block.text}</h2>
    if (block.type === 'paragraph') return <p key={key}>{block.text}</p>
    if (block.type === 'list' && Array.isArray(block.items)) return <ul key={key}>{block.items.map((item, itemIndex) => <li key={`${key}-${itemIndex}`}>{item}</li>)}</ul>
    if (block.type === 'image') {
      const src = safeResourceUrl(block.src)
      return src ? <img key={key} src={src} alt={typeof block.alt === 'string' ? block.alt : ''} loading="lazy" /> : null
    }
    if (block.type === 'resource') {
      const href = safeResourceUrl(block.url)
      return href ? <p key={key}><a className="text-link" href={href} target="_blank" rel="noreferrer">{block.label || 'Open resource'} -&gt;</a></p> : null
    }
    return null
  })
}
