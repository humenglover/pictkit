import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft } from 'lucide-react'
import { Helmet } from 'react-helmet-async'
import NotFoundImg from '@/assets/404.png'

export default function NotFound() {
  const { t } = useTranslation()

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center min-h-[60vh]">
      <Helmet>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="mb-6 pointer-events-none select-none drop-shadow-sm hover:scale-105 transition-transform duration-500 ease-out animate-roll-in">
        <img src={NotFoundImg} alt="404 Not Found" className="w-64 md:w-80 h-auto object-contain" />
      </div>
      
      <h2 className="text-xl font-bold text-secondary mb-6">
        {t('common.pageNotFound', '抱歉，页面找不到了')}
      </h2>
      
      <p className="text-tertiary max-w-md mx-auto mb-8 text-sm">
        {t('common.pageNotFoundDesc', '你访问的链接可能已经失效，或者该页面已被移除。请检查网址是否输入正确。')}
      </p>

      <Link
        to="/"
        className="flex items-center gap-2 px-6 py-3 bg-blue hover:bg-blue/90 text-white font-bold rounded-xl shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5"
      >
        <ArrowLeft size={18} />
        {t('common.backToHome', '返回首页')}
      </Link>
    </div>
  )
}
