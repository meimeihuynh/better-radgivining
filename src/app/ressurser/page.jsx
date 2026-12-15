import RessursPage from "../components/RessursPage";

export const metadata = {
  title: "Ressurser for utdanningsvalg | Hamar katedralskole",
};

export default async function Ressurser({ searchParams }) {
  const params = await searchParams;
  const initialQuery = typeof params.q === 'string' ? params.q : '';
  return <RessursPage initialQuery={initialQuery} />;
}
