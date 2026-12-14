import DisclosureField from '../ui/DisclosureField';
import Icon from '../ui/Icons';
const points=[
 {icon:'user',title:'Создание профиля',text:'Укажите имя и ваш адрес. После создания профиля вы получаете доступ к книгам. Полный доступ открывает администратор.'},
 {icon:'auth',title:'Авторизация',text:'Вход подтверждается одноразовым кодом из Telegram, без пароля. После подтверждения Supabase выдаёт токен — цифровой ключ, которым приложение подтверждает ваш вход при запросах. Сессия сохраняется в браузере до выхода из аккаунта.'},
 {icon:'data',title:'Хранение данных',text:'Профиль, фото, книги, лайки и история активности хранятся в Supabase. Запросы передаются по защищённому соединению HTTPS с шифрованием TLS. Доступ к данным ограничен правами вашего аккаунта. Владельцы клуба pereplet не распространяют эти данные для маркетинга или других целей, не связанных с работой клуба. Обработка данных Telegram и Supabase регулируется правилами этих сервисов.'},
];
export default function AccountInfoField({open,onOpenChange}){
 return <DisclosureField label="Конфиденциальность данных" className="account-info-tracker" wrapperClassName="account-info-field" open={open} onOpenChange={onOpenChange}>
  <div className="disclosure-content account-info-content"><ul>{points.map(point=><li key={point.title}><Icon name={point.icon}/><p><strong>{point.title}.</strong> {point.text}</p></li>)}</ul></div>
 </DisclosureField>;
}
