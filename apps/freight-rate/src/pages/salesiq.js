import Script from 'next/script';
import React from 'react';

export default class Salesiq extends React.Component {
  constructor(props) {
    super(props);
    this.hasCode = props.hasOwnProperty('widgetCode');
  }

  render() {
    return this.hasCode ? (
      <>
        <Script
          id="zoho-salesiq-init"
          dangerouslySetInnerHTML={{
            __html:
              'window.$zoho=window.$zoho || {};$zoho.salesiq=$zoho.salesiq||{ready:function(){}}',
          }}
        />
        <Script id="zsiqscript" src={`${this.props.domain}?wc=${this.props.widgetCode}`} defer />
      </>
    ) : (
      <div style={{ color: 'red' }}>Need to pass widget code</div>
    );
  }
}
