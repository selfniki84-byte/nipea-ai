export function FrenchBonus({ showCorrection = false }: { showCorrection?: boolean }) {
  return (
    <>
      With valid results of NCLC 7 or higher in all four French skills, you get 25 additional CRS points.
      You get another 25 if all four English skills reach CLB 5 or higher.
      For example, English levels of 4, 5, 5 and 5 leave you at 25 points. With no English test, you also get 25.
      The bonus is the same whichever language you list first. Check test expiry in the{' '}
      <a className="underline" href="https://www.canada.ca/en/immigration-refugees-citizenship/corporate/mandate/policies-operational-instructions-agreements/ministerial-instructions/express-entry-application-management-system/current.html">
        Ministerial Instructions, section 32
      </a>.
      {showCorrection && (
        <small className="block">
          Correction, 20 December 2026: We previously left mixed English scores unclear.
          One English skill below CLB 5 rules out only the second 25 points.
        </small>
      )}
    </>
  );
}
