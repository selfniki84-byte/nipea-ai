const email = 'connect@mapleentry.com';

export function PublisherEmail() {
  return <a className="wrap-anywhere" href={`mailto:${email}`}>{email}</a>;
}
