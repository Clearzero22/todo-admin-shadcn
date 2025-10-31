import { CheckSquare, Square, ChevronDown, ChevronRight, Code, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Block } from '../data/schema'

interface BlockRendererProps {
  block: Block
  className?: string
}

export function BlockRenderer({ block, className }: BlockRendererProps) {
  const renderBlock = () => {
    switch (block.type) {
      case 'paragraph':
        return (
          <p className="whitespace-pre-wrap">
            {block.content}
          </p>
        )
      
      case 'heading1':
        return (
          <h1 className="text-2xl font-bold mt-4 mb-2">
            {block.content}
          </h1>
        )
      
      case 'heading2':
        return (
          <h2 className="text-xl font-bold mt-4 mb-2">
            {block.content}
          </h2>
        )
      
      case 'heading3':
        return (
          <h3 className="text-lg font-bold mt-4 mb-2">
            {block.content}
          </h3>
        )
      
      case 'todo':
        return (
          <div className="flex items-center gap-2 py-1">
            <input 
              type="checkbox" 
              checked={block.checked || false}
              readOnly
              className="h-4 w-4 rounded border-gray-300"
            />
            <span className={cn(block.checked ? 'line-through text-muted-foreground' : '')}>
              {block.content}
            </span>
          </div>
        )
      
      case 'toggle':
        return (
          <div className="border-l-2 border-gray-200 pl-3 my-2">
            <details className="cursor-pointer">
              <summary className="flex items-center gap-2 list-none">
                {block.collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                <span>{block.content}</span>
              </summary>
              {block.children && block.children.length > 0 && (
                <div className="ml-4 mt-2">
                  {block.children.map((childBlock, index) => (
                    <BlockRenderer key={childBlock.id || index} block={childBlock} />
                  ))}
                </div>
              )}
            </details>
          </div>
        )
      
      case 'quote':
        return (
          <blockquote className="border-l-4 border-border pl-4 italic text-muted-foreground my-2">
            {block.content}
          </blockquote>
        )
      
      case 'code':
        return (
          <pre className="bg-muted p-3 rounded-md overflow-x-auto my-2 text-sm dark:bg-card">
            <code>{block.content}</code>
          </pre>
        )
      
      case 'divider':
        return <hr className="my-4" />
      
      case 'bulleted-list':
        return (
          <ul className="list-disc pl-5 my-2">
            {block.children && block.children.length > 0 ? (
              block.children.map((item, index) => (
                <li key={item.id || index} className="py-1">
                  <BlockRenderer block={item} />
                </li>
              ))
            ) : (
              <li className="py-1">{block.content}</li>
            )}
          </ul>
        )
      
      case 'numbered-list':
        return (
          <ol className="list-decimal pl-5 my-2">
            {block.children && block.children.length > 0 ? (
              block.children.map((item, index) => (
                <li key={item.id || index} className="py-1">
                  <BlockRenderer block={item} />
                </li>
              ))
            ) : (
              <li className="py-1">{block.content}</li>
            )}
          </ol>
        )
      
      case 'list-item':
        return (
          <div className="flex items-start gap-2">
            {block.checked !== undefined ? (
              <>
                <input 
                  type="checkbox" 
                  checked={block.checked}
                  readOnly
                  className="mt-1 h-4 w-4 rounded border-gray-300"
                />
                <span className={cn(block.checked ? 'line-through text-muted-foreground' : '')}>
                  {block.content}
                </span>
              </>
            ) : (
              <span>{block.content}</span>
            )}
          </div>
        )
      
      default:
        return <p>{block.content}</p>
    }
  }

  return (
    <div className={cn("block-renderer", className)}>
      {renderBlock()}
    </div>
  )
}