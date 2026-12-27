export const items={
 postcard:'Открытка «Тула»',
 ticket:'Билет на выставку «Город в деталях» · двор «Октавы»',
 voucher:'Сертификат «Волны» · один напиток «Второе дыхание»',
 print:'Памятный оттиск «Окна Октавы»'
}

const trades={
 purchase:['','postcard'],gift:['postcard','ticket'],exhibit:['ticket','print'],
 swap:['ticket','voucher'],redeem:['voucher','redeemed']
}
export const price=100
export function exchange(wallet,action){
 const pair=trades[action]
 if(!pair||wallet.exchange!==pair[0])return false
 if(action==='purchase'){
  if(wallet.money<price)return false
  wallet.money-=price
 }
 if(action==='redeem')wallet.stock.wave=(wallet.stock.wave||0)+1
 wallet.exchange=pair[1]
 return true
}
