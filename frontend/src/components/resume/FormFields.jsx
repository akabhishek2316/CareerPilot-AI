import React from 'react'
import { FiTrash2, FiPlus } from 'react-icons/fi'

const labelClass = 'mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-black/65'

const inputClass =
    'w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-sm text-[#0A0A0A] ' +
    'shadow-[0_1px_2px_rgba(0,0,0,0.06)] outline-none transition ' +
    'placeholder:text-black/30 focus:border-black/70 focus:ring-2 focus:ring-black/10'

// Single line input
export const Field = ({ label, value, onChange, placeholder, type = 'text' }) => (
    <label className='block'>
        <span className={labelClass}>{label}</span>
        <input
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className={inputClass}
        />
    </label>
)

// Multi line input
export const TextArea = ({ label, value, onChange, placeholder, rows = 4, hint }) => (
    <label className='block'>
        <span className={labelClass}>{label}</span>
        <textarea
            rows={rows}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className={`${inputClass} resize-y leading-relaxed`}
        />
        {hint && <span className='mt-2 block text-[11px] text-black/40'>{hint}</span>}
    </label>
)

// Card for repeatable entries (experience / projects / education)
export const EntryCard = ({ onRemove, children }) => (
    <div className='relative rounded-2xl border border-black/12 bg-[#F8F9FA] p-4 pr-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] sm:p-5'>
        <button
            type='button'
            onClick={onRemove}
            title='Remove'
            className='absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-lg text-black/35 transition-colors hover:bg-black/5 hover:text-red-600'
        >
            <FiTrash2 size={14} />
        </button>

        <div className='space-y-4 sm:pr-7'>{children}</div>
    </div>
)

export const AddButton = ({ label, onClick }) => (
    <button
        type='button'
        onClick={onClick}
        className='flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-black/20 text-sm text-black/55 transition-colors hover:border-black/40 hover:bg-black/[0.02] hover:text-black'
    >
        <FiPlus size={15} />
        {label}
    </button>
)
