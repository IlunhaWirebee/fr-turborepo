export function SignUpAgreements() {
  return (
    <p className="text-sm text-gray-700">
      <a href="/terms" target="_blank" className="underline">
        Terms of Use
      </a>{' '}
      &{' '}
      <a href="/privacy-policy" target="_blank" className="underline">
        Privacy Policy
      </a>{' '}
      &{' '}
      <a href="/cookies" target="_blank" className="underline">
        Cookies
      </a>
    </p>
  );
}
