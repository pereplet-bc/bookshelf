import Icon from '../../../components/ui/Icons';
import BookLikes from './BookLikes';
import BookActions from './BookActions';
import {languages,bookTelegramChat,bookTerms,bookAddedDate} from '../../../lib/books';
export default function BookCard({book,manageable,busy,districtTitle,onEdit,onDelete,onShelf,likesStore,mine=false,isAdmin=false,canInteract=true}) {
 const url=bookTelegramChat(book);
 const showOwnerStatus=mine&&!isAdmin&&manageable;
 const district=districtTitle||book.district||'—';
 const title=[book.title,book.author?.trim()].filter(Boolean).join(', ');
 return <li className="book-card" aria-labelledby={'book-'+book.id}>
  <div className="card-top"><h3 className="book-title" title={title} id={'book-'+book.id}>{title}</h3>

  </div>
  <dl className="card-details">
   <div className="book-detail-item"><dt className="book-detail-icon" title="Язык"><span className="sr-only">Язык</span><Icon name="language"/></dt><dd title={languages[book.language]}>{languages[book.language]||'язык не указан'}</dd></div>
   <div className="book-detail-item card-district"><dt className="book-detail-icon" title="Район"><span className="sr-only">Район</span><Icon name="location"/></dt><dd title={district} className={book.district_id==='new-year-event'?'pickup-location':undefined}>{district}{book.district_id==='new-year-event'&&<span className="pickup-tree" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M16 1L23 10H20L27 18H23L31 27H1L9 18H5L12 10H9Z" fill="#23713d"/><path d="M14 26H18V32H14Z" fill="#23713d"/><g fill="#ffd700"><circle cx="16" cy="7" r="1.6"/><circle cx="12" cy="14" r="1.6"/><circle cx="20" cy="16" r="1.6"/><circle cx="10" cy="23" r="1.6"/><circle cx="22" cy="24" r="1.6"/></g></svg></span>}</dd></div>
   <div className={`book-detail-item ${book.offer_type==='отдам'?'terms-give':book.offer_type==='продам'?'terms-sell':''}`}><dt className="book-detail-icon" title="Условия"><span className="sr-only">Условия</span><Icon name={book.offer_type==='продам'?'sell':book.offer_type==='отдам'?'give':'terms'}/></dt><dd title={bookTerms(book)}>{bookTerms(book)}</dd></div>
   <div className="book-detail-item card-date"><dt className="book-detail-icon" title="Дата добавления"><span className="sr-only">Дата добавления</span><Icon name="date"/></dt><dd><time className="book-added-date" dateTime={book.created_at||undefined}>{bookAddedDate(book.created_at)}</time></dd></div>
  </dl>
  {(mine||canInteract||isAdmin)&&<div className="card-footer">{showOwnerStatus?<div className="card-owner"><span className={`shelf-state-chip ${book.publication_status==='pre_published'?'awaiting-publication':book.available===false?'removed':'on-shelf'}`}>{book.publication_status==='pre_published'?'Ожидает публикации':book.available===false?'Убрана с полки':'На полке'}</span></div>:<div className="card-owner card-owner-contact"><span className="owner-label">написать владельцу:</span>{url?<a className="write-button" href={url} rel="noreferrer">{book.owner_name||'—'}</a>:<span>{book.owner_name||'—'}</span>}</div>}<div className="card-footer-actions">{canInteract&&likesStore&&<BookLikes book={book} store={likesStore}/>} {manageable&&<BookActions {...{book,busy,onShelf,onEdit,onDelete}}/>}</div></div>}
  {isAdmin&&<div className="card-admin-statuses" aria-label="Статус книги"><span className={`shelf-state-chip ${book.publication_status==='pre_published'?'awaiting-publication':book.available===false?'removed':'on-shelf'}`}>{book.publication_status==='pre_published'?'Ожидает публикации':book.available===false?'Убрана с полки':'На полке'}</span>{book.publication_status==='pre_published'&&book.available===false&&<span className="shelf-state-chip removed">Убрана с полки</span>}</div>}
 </li>;
}
