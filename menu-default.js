// القائمة الأولية. بعد أول حفظ من لوحة الإدارة بتصير القائمة المحفوظة هي المعتمدة.
(() => {
  const W = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/';
  const w = (d, f) => W + d + '/' + f + '/500px-' + f;
  const sujuk = w('2/20', 'Hocapasa_Pidecisi%2C_Sucuklu_Pide_%2814285595564%29.jpg');
  const chicken = w('d/d4', 'Chicken_Pizza_made_in_Uganda.jpg');
  const p = (id, cat, name, price, img = '', desc = '', popular = false) =>
    ({ id, cat, name, desc, price, sizes: [], extras: [], img, popular, on: true });
  const z = (id, name, mid, fam, img, desc, popular = false) =>
    ({ ...p(id, 'pizza', name, mid, img, desc, popular), sizes: [{ id: 'm', name: 'وسط', price: mid }, { id: 'f', name: 'عائلي', price: fam }] });

  window.AGHA_DEFAULT = {
    settings: {
      name: 'مطعم الأغا', slogan: 'طعم لا يُقاوَم', whatsapp: '00963945277468', phone: '0945277468',
      address: '', hours: '', fee: 0, open: true, currency: 'ل.س'
    },
    cats: [
      { id: 'cheese', name: 'فطائر الجبنة', img: 'img/cheese.jpg' },
      { id: 'manakish', name: 'المناقيش', img: 'img/manakish.jpg' },
      { id: 'mix', name: 'فطائر متنوعة', img: sujuk },
      { id: 'pizza', name: 'البيتزا', img: 'img/pizza.jpg' },
      { id: 'sweet', name: 'الفطائر الحلوة', img: 'img/sweet.jpg' }
    ],
    products: [
      p('jebneh', 'cheese', 'جبنة سادة', 60, 'img/p_cheese.jpg', 'جبنة سايحة من الفرن', true),
      p('shamieh', 'cheese', 'شامية', 60),
      p('kashkawan', 'cheese', 'قشقوان', 60, w('c/ca', 'Ka%C5%9Farl%C4%B1_pide_in_Ankara%2C_Turkey.jpg'), 'قشقوان محمّر بالفرن'),
      p('kiri', 'cheese', 'جبنة دهن كيري', 60),
      p('jeb-muh', 'cheese', 'جبنة ومحمرة', 60),
      p('zaatar', 'manakish', 'زعتر', 60, 'img/manakish.jpg', 'زعتر وزيت من الفرن', true),
      p('muhammara', 'manakish', 'محمرة', 60, w('9/99', 'Biberli_Ekmek.jpg'), 'محمرة على عجينة مخبوزة'),
      p('muh-kash', 'manakish', 'محمرة وقشقوان', 90),
      p('sfiha', 'manakish', 'صفيحة خضار', 60),
      p('debs', 'manakish', 'دبس رمان', 60),
      p('sujuk', 'mix', 'سجق', 60, sujuk, 'سجق محمّر بالفرن'),
      p('mexicano', 'mix', 'مكسيكانو', 60),
      p('shawarma', 'mix', 'شاورما', 75, chicken, 'شاورما على عجينة مخبوزة'),
      p('mini-pizza', 'mix', 'فطائر بيتزا', 60, w('7/7e', 'Mini_Pizza_in_Hong_Kong.jpg'), 'بيتزا صغيرة لشخص واحد'),
      p('big-pizza', 'mix', 'بيتزا حجم أكبر', 100, w('a/a3', 'Eq_it-na_pizza-margherita_sep2005_sml.jpg'), 'فطيرة بيتزا بحجم أكبر'),
      z('pz-veg', 'بيتزا خضار', 750, 900, 'img/offer.jpg', 'خضار مشكّلة وجبنة', true),
      z('pz-sujuk', 'بيتزا سجق', 770, 930, sujuk, 'سجق وجبنة'),
      z('pz-shaw', 'بيتزا شاورما', 800, 950, chicken, 'شاورما وجبنة'),
      z('pz-mex', 'بيتزا مكسيكانو', 800, 950, '', ''),
      p('choco', 'sweet', 'شوكولا', 60, 'img/p_choc.jpg', 'محشية شوكولا', true)
    ],
    offers: [{ id: 'family', title: 'لمّة العيلة', text: 'بيتزا عائلي خضار', price: 900, img: 'img/offer.jpg', on: true }]
  };
})();
