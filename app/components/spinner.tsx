import s from './spinner.module.css';
export default function Spinner({label='Загрузка…'}:{label?:string}){
 return <div className={s.area} role="status"><span className={s.circle} aria-hidden="true"/><span className={s.label}>{label}</span></div>;
}
