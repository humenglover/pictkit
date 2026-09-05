import { useTranslation } from 'react-i18next'
import { Shield } from 'lucide-react'
import ReactMarkdown from 'react-markdown'

export default function PrivacyPolicy() {
  const { t } = useTranslation()

  return (
    <div className="w-full max-w-3xl mx-auto px-6 py-12">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-blue-muted rounded-xl text-blue">
          <Shield size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-primary">
            {t("docs.privacy.title")}
          </h1>
          <p className="text-sm text-secondary mt-1">
            {t("docs.privacy.lastUpdated")}
          </p>
        </div>
      </div>

      <div className="space-y-10">
        {(t('docs.privacy.sections', { returnObjects: true }) as Array<{title: string, content: string}>).map((section, index) => (
          <section key={index}>
            <h2 className="text-lg font-semibold text-primary mb-3">
              {section.title}
            </h2>
            <div className="leading-relaxed text-sm text-secondary max-w-none">
              <ReactMarkdown
                components={{
                  p: ({node, ...props}) => <p className="mb-3 last:mb-0" {...props} />,
                  ul: ({node, ...props}) => <ul className="list-disc pl-5 mb-3 space-y-1" {...props} />,
                  li: ({node, ...props}) => <li {...props} />,
                  strong: ({node, ...props}) => <strong className="font-bold text-primary" {...props} />,
                  blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-blue pl-4 py-1 my-3 text-secondary italic bg-bg-muted rounded-r-md" {...props} />,
                  a: ({node, href, children, ...props}) => (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue underline underline-offset-2 hover:opacity-80 transition-opacity font-medium"
                      {...props}
                    >
                      {children}
                    </a>
                  )
                }}
              >
                {section.content}
              </ReactMarkdown>
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
