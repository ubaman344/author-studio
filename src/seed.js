const seed=[
['Guillaume Musso','France','La Fille de Brooklyn','XO reports over 28 million copies sold worldwide across his novels.','https://www.gmusso-xoeditions.com/en/a-travers-le-monde/','Calmann-Lévy · foreign rights team. Ask for a referral.','https://www.guillaumemusso.com/faq/foreign-rights/','La photo qui bouleverse le récit me donne envie de découvrir un secret différent à la fin de chaque épisode.','https://www.guillaumemusso.com/livre/la-fille-de-brooklyn-9782253912828/'],
['Sebastian Fitzek','Germany','Die Therapie','The author’s site identifies this bestseller and its screen adaptation.','https://sebastianfitzek.de/film/die-therapie/','Literary agent listed under Mein Literaturagent','https://sebastianfitzek.de/impressum/','Die rätselhafte Besucherin bringt mich auf die Idee, eine neue Geschichte in einer Reihe widersprüchlicher Tonaufnahmen zu erzählen.','https://sebastianfitzek.de/buch/die-therapie/'],
['Laura Esquivel','Mexico','Como agua para chocolate','Scenic Rights reports translations into more than 30 languages.','https://www.scenicrights.com/wp-content/uploads/2023/09/d6Pe7bfL0TwxX9wYVPw.pdf#page=4','Scenic Rights · rights inquiry form. Confirm current representation.','https://www.scenicrights.com/es/contacto/','La relación entre cocina y memoria me inspiró una idea para una historia nueva en la que cada episodio empieza con un sonido de la cocina.','https://www.scenicrights.com/wp-content/uploads/2023/09/d6Pe7bfL0TwxX9wYVPw.pdf#page=3']]

export default seed.map(([name,market,work,audience,proofURL,rep,route,hook,workURL],i)=>({
  name,market,work,audience,proofURL,route,hook,workURL,rep,
  published:i===0?'2026-03-03':'', releaseURL:i===0?'https://www.guillaumemusso.com/livre/nouveaute-2026-9782702192979/':'', genre:['Thriller','Thriller','Romance'][i],
  channel:['Publisher','Literary agent','Referral'][i],
  fit:['A single photograph can anchor a sequence of revelations.','Conflicting accounts can unfold through separate recorded interviews.','Kitchen sounds could introduce a different family memory each episode.'][i]
}))

