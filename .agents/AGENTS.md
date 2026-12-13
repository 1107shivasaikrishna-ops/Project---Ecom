
# Next.js App Router Rules
- **Layouts & Pages**: NEVER return children directly or wrap the top-level return in a React Fragment (<></>) in layout.tsx or page.tsx. This causes a known Next.js OuterLayoutRouter missing key warning. Always wrap children in a DOM element (e.g., <div>{children}</div> or <main>{children}</main>).
