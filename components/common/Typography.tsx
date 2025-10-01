import React from 'react';
import { cn } from '@/lib/utils';

interface TypographyProps {
  children: React.ReactNode;
  className?: string;
}

// Heading Components
export function H1({
  children,
  className,
  ...props
}: TypographyProps & React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h1
      className={cn(
        'font-heading text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl',
        className
      )}
      {...props}
    >
      {children}
    </h1>
  );
}

export function H2({
  children,
  className,
  ...props
}: TypographyProps & React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h2
      className={cn(
        'font-heading text-2xl font-semibold leading-tight tracking-tight text-foreground sm:text-3xl lg:text-4xl',
        className
      )}
      {...props}
    >
      {children}
    </h2>
  );
}

export function H3({
  children,
  className,
  ...props
}: TypographyProps & React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn(
        'font-heading text-xl font-semibold leading-snug tracking-tight text-foreground sm:text-2xl lg:text-3xl',
        className
      )}
      {...props}
    >
      {children}
    </h3>
  );
}

export function H4({
  children,
  className,
  ...props
}: TypographyProps & React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h4
      className={cn(
        'font-heading text-lg font-semibold leading-snug tracking-tight text-foreground sm:text-xl lg:text-2xl',
        className
      )}
      {...props}
    >
      {children}
    </h4>
  );
}

export function H5({
  children,
  className,
  ...props
}: TypographyProps & React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h5
      className={cn(
        'font-heading text-base font-semibold leading-snug tracking-tight text-foreground sm:text-lg lg:text-xl',
        className
      )}
      {...props}
    >
      {children}
    </h5>
  );
}

export function H6({
  children,
  className,
  ...props
}: TypographyProps & React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h6
      className={cn(
        'font-heading text-sm font-semibold leading-snug tracking-tight text-foreground sm:text-base lg:text-lg',
        className
      )}
      {...props}
    >
      {children}
    </h6>
  );
}

// Body Text Components
export function P({
  children,
  className,
  ...props
}: TypographyProps & React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn(
        'text-base leading-relaxed text-muted-foreground',
        className
      )}
      {...props}
    >
      {children}
    </p>
  );
}

export function Lead({
  children,
  className,
  ...props
}: TypographyProps & React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn(
        'text-lg leading-relaxed text-muted-foreground sm:text-xl',
        className
      )}
      {...props}
    >
      {children}
    </p>
  );
}

export function Large({
  children,
  className,
  ...props
}: TypographyProps & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'text-lg font-semibold leading-relaxed text-foreground',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function Small({
  children,
  className,
  ...props
}: TypographyProps & React.HTMLAttributes<HTMLElement>) {
  return (
    <small
      className={cn(
        'text-sm font-medium leading-relaxed text-muted-foreground',
        className
      )}
      {...props}
    >
      {children}
    </small>
  );
}

export function Muted({
  children,
  className,
  ...props
}: TypographyProps & React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn('text-sm leading-relaxed text-muted-foreground', className)}
      {...props}
    >
      {children}
    </p>
  );
}

// Specialized Components
export function Blockquote({
  children,
  className,
  ...props
}: TypographyProps & React.HTMLAttributes<HTMLQuoteElement>) {
  return (
    <blockquote
      className={cn(
        'mt-6 border-l-2 border-primary pl-6 italic text-muted-foreground',
        className
      )}
      {...props}
    >
      {children}
    </blockquote>
  );
}

export function Code({
  children,
  className,
  ...props
}: TypographyProps & React.HTMLAttributes<HTMLElement>) {
  return (
    <code
      className={cn(
        'relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold',
        className
      )}
      {...props}
    >
      {children}
    </code>
  );
}

export function Pre({
  children,
  className,
  ...props
}: TypographyProps & React.HTMLAttributes<HTMLPreElement>) {
  return (
    <pre
      className={cn(
        'mb-4 mt-6 overflow-x-auto rounded-lg border bg-muted p-4',
        className
      )}
      {...props}
    >
      <code className="relative rounded bg-transparent px-0 py-0 font-mono text-sm">
        {children}
      </code>
    </pre>
  );
}

// List Components
export function Ul({
  children,
  className,
  ...props
}: TypographyProps & React.HTMLAttributes<HTMLUListElement>) {
  return (
    <ul className={cn('my-6 ml-6 list-disc [&>li]:mt-2', className)} {...props}>
      {children}
    </ul>
  );
}

export function Ol({
  children,
  className,
  ...props
}: TypographyProps & React.HTMLAttributes<HTMLOListElement>) {
  return (
    <ol
      className={cn('my-6 ml-6 list-decimal [&>li]:mt-2', className)}
      {...props}
    >
      {children}
    </ol>
  );
}

export function Li({
  children,
  className,
  ...props
}: TypographyProps & React.HTMLAttributes<HTMLLIElement>) {
  return (
    <li className={cn('text-muted-foreground', className)} {...props}>
      {children}
    </li>
  );
}

// Link Component
export function A({
  children,
  className,
  ...props
}: TypographyProps & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      className={cn(
        'font-medium text-primary underline underline-offset-4 hover:text-primary/80',
        className
      )}
      {...props}
    >
      {children}
    </a>
  );
}
