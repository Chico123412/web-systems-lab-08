import { useEffect, useRef, type ReactNode } from 'react'
import './Modal.scss'

interface Props {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
}
export function Modal({ open, title, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (open && dialog && !dialog.open) dialog.showModal()
    if (!open && dialog?.open) dialog.close()
  }, [open])
  return (
    <dialog
      ref={ref}
      className="modal"
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      <header className="modal__header">
        <h2 className="modal__title">{title}</h2>
        <button className="modal__close" type="button" aria-label="Закрити" onClick={onClose}>
          ×
        </button>
      </header>
      {children}
    </dialog>
  )
}
