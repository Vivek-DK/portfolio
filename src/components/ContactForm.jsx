import { useRef, useState } from 'react'
import { formKey, links } from '../data'

const FIELDS = {
  name: { label: 'Your name', placeholder: 'Vivek D K', autoComplete: 'name' },
  email: { label: 'Your email', placeholder: 'vivek@company.com', type: 'email', autoComplete: 'email' },
  company: { label: 'Company (optional)', placeholder: 'Company name', autoComplete: 'organization' },
  message: { label: 'Message', placeholder: 'Tell me about the role or project', multiline: true },
}

const EMPTY = { name: '', email: '', company: '', message: '' }

const check = {
  name: (v) => (v ? '' : 'Enter your name.'),
  email: (v) => {
    if (!v) return 'Enter your email so I can reply.'
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Enter a full email address, like vivek@company.com.'
  },
  company: () => '',
  message: (v) => {
    if (!v) return 'Write a message.'
    return v.length < 10 ? 'Add a little more detail, at least 10 characters.' : ''
  },
}

const send = async ({ company, ...data }, botcheck) => {
  const res = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      access_key: formKey,
      subject: `Portfolio message from ${data.name}`,
      ...data,
      replyto: data.email, // Pressing Reply in the inbox answers the visitor.
      ...(company && { company }),
      botcheck,
    }),
  })
  const result = await res.json()
  if (!res.ok || !result.success) throw new Error(result.message)
}

const ContactForm = () => {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')
  const formRef = useRef(null)

  const change = ({ target: { name, value } }) => {
    setValues((v) => ({ ...v, [name]: value }))
    // Once a field shows an error, clear it as soon as it is fixed.
    if (errors[name]) setErrors((e) => ({ ...e, [name]: check[name](value.trim()) }))
  }

  // Leaving a filled-in field checks it. Empty ones wait until Send.
  const blur = ({ target: { name, value } }) => {
    if (value.trim()) setErrors((e) => ({ ...e, [name]: check[name](value.trim()) }))
  }

  const submit = async (event) => {
    event.preventDefault()
    const data = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v.trim()]))
    const found = Object.fromEntries(Object.keys(FIELDS).map((name) => [name, check[name](data[name])]))
    setErrors(found)
    const firstWrong = Object.keys(FIELDS).find((name) => found[name])
    if (firstWrong) {
      setStatus('idle')
      formRef.current.elements[firstWrong].focus()
      return
    }

    setStatus('sending')
    try {
      await send(data, formRef.current.elements.botcheck.checked)
      setValues(EMPTY)
      setStatus('sent')
    } catch {
      setStatus('failed')
    }
  }

  const field = (name) => {
    const { label, multiline, type = 'text', ...rest } = FIELDS[name]
    const props = {
      id: `contact-${name}`,
      name,
      value: values[name],
      onChange: change,
      onBlur: blur,
      'aria-required': name !== 'company',
      'aria-invalid': Boolean(errors[name]),
      'aria-describedby': errors[name] ? `contact-${name}-error` : undefined,
      ...rest,
    }
    return (
      <div className="field">
        <label htmlFor={props.id}>{label}</label>
        {multiline ? <textarea rows="5" {...props} /> : <input type={type} {...props} />}
        {errors[name] && (
          <p className="field-error" id={`contact-${name}-error`}>
            {errors[name]}
          </p>
        )}
      </div>
    )
  }

  return (
    <form className="form" onSubmit={submit} ref={formRef} noValidate>
      <div className="form-pair">
        {field('name')}
        {field('email')}
      </div>
      {field('company')}
      {field('message')}
      {/* Spam trap: people never see this box, bots tick it. */}
      <input type="checkbox" name="botcheck" className="trap" tabIndex={-1} aria-hidden="true" />
      <button type="submit" className="button" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending' : 'Send message'}
      </button>
      <p className="form-status" role="status">
        {status === 'sent' && 'Message sent. I will reply to your email.'}
        {status === 'failed' && `The message did not send. Please write to ${links.email} instead.`}
      </p>
    </form>
  )
}

export default ContactForm
