import React from 'react';
import { Translation } from 'react-i18next';
import { translations } from 'locales/i18n';
import styled from 'styled-components';
import { Link } from '@cfxjs/sirius-next-common/dist/components/Link';
import { Text } from '@cfxjs/sirius-next-common/dist/components/Text';
import { renderAddress } from './utils';
import NotApplicable from 'app/components/TxnComponents/NotApplicable';

import {
  formatBalance,
  formatNumber,
  toThousands,
} from '@cfxjs/sirius-next-common/dist/utils';
import { ValueHighlight } from '@cfxjs/sirius-next-common/dist/components/Highlight';
import { AAFailedReason } from '@cfxjs/sirius-next-common/dist/components/AAFailedReason';
import {
  Failed,
  Warning,
} from '@cfxjs/sirius-next-common/dist/components/Icons';
import { Tooltip } from '@cfxjs/sirius-next-common/dist/components/Tooltip';
import { useAddressNameMap } from '@cfxjs/sirius-next-common/dist/utils/hooks/useAddressNameMap';
import { shortenAddress } from '@cfx-kit/dapp-utils/dist/address';
import { getAddressNameInfo } from '@cfxjs/sirius-next-common/dist/components/AddressContainer/utils';

export const aaHash = {
  title: (
    <Translation>
      {t => t(translations.general.table.aaTransaction.userOpHash)}
    </Translation>
  ),
  dataIndex: 'userOpHash',
  key: 'userOpHash',
  width: 1,
  render: (value, row) => {
    return (
      <HashWrapper>
        {row.success === false && (
          <Tooltip
            title={
              row.failedReason && (
                <AAFailedReason
                  data={row.failedReason}
                  fallback={
                    <Translation>
                      {t => t(translations.accountAbstraction.aaTxFailed)}
                    </Translation>
                  }
                />
              )
            }
            className="tooltip-trigger"
          >
            <Failed className="status" />
          </Tooltip>
        )}
        <Link href={`/tx/${value}`}>
          <Text tag="span" hoverValue={value}>
            <SpanWrap>{value}</SpanWrap>
          </Text>
        </Link>
      </HashWrapper>
    );
  },
};

export const bundleHash = {
  title: (
    <Translation>
      {t => t(translations.general.table.aaTransaction.bundleHash)}
    </Translation>
  ),
  dataIndex: 'txHash',
  key: 'txHash',
  width: 1,
  render: (value, row, index, showError = true) => {
    return (
      <HashWrapper>
        {/* bundle tx failed */}
        {showError && row.status !== 0 && (
          <Tooltip title={row.errMsg} className="tooltip-trigger">
            <Failed className="status" />
          </Tooltip>
        )}
        {/* internal aa tx failed */}
        {showError && row.status === 0 && row.failedTxCount !== 0 && (
          <Tooltip
            title={
              <Translation>
                {t => t(translations.accountAbstraction.internalTxFailed)}
              </Translation>
            }
            className="tooltip-trigger"
          >
            <Warning className="status warning" />
          </Tooltip>
        )}
        <Link href={`/tx/${value}`}>
          <Text tag="span" hoverValue={value}>
            <SpanWrap>{value}</SpanWrap>
          </Text>
        </Link>
      </HashWrapper>
    );
  },
};

export const from = {
  title: (
    <Translation>
      {t => t(translations.general.table.aaTransaction.from)}
    </Translation>
  ),
  dataIndex: 'senderHex',
  key: 'senderHex',
  width: 1,
  render: (value, row) => {
    return renderAddress(value, row);
  },
};

export const bundler = {
  title: (
    <Translation>
      {t => t(translations.general.table.aaTransaction.bundler)}
    </Translation>
  ),
  dataIndex: 'bundlerHex',
  key: 'bundlerHex',
  width: 1,
  render: (value, row) => {
    return renderAddress(value, row);
  },
};

export const entryPoint = {
  title: (
    <Translation>
      {t => t(translations.general.table.aaTransaction.entryPoint)}
    </Translation>
  ),
  dataIndex: 'entryPointHex',
  key: 'entryPointHex',
  width: 1,
  render: (value, row) => {
    return renderAddress(value, row);
  },
};

const isNativeTransfer = methodId => !methodId || methodId === '0x';

const CallItem = ({ call, index, nameMap }) => {
  const { method, methodId, to } = call;
  const nameInfo = getAddressNameInfo(to, nameMap);
  const target = nameInfo?.alias || shortenAddress(to);
  const nativeTransfer = isNativeTransfer(methodId);
  return (
    <div className="call-item">
      {index + 1}.
      {nativeTransfer ? (
        'Native transfer'
      ) : method ? (
        <>
          {target}.{method}
        </>
      ) : (
        <>
          Unknown call · {methodId}
          <br />
          Target: {target}
        </>
      )}
    </div>
  );
};
const CallsTooltip = ({ method, parsedMethods }) => {
  const callsCount = parsedMethods.length;
  const contractCallsCount = parsedMethods.filter(
    m => !isNativeTransfer(m.methodId),
  ).length;
  const decodedCallsCount = parsedMethods.filter(m => !!m.method).length;
  const isAllDecoded = contractCallsCount === decodedCallsCount;
  const { data: nameMap } = useAddressNameMap(parsedMethods.map(i => i.to));

  return (
    <StyledCallsTooltipWrapper>
      <div className="calls-title">
        {method} / {callsCount} {callsCount === 1 ? 'call' : 'calls'}{' '}
        {isAllDecoded || callsCount === 1
          ? null
          : `/ ${decodedCallsCount} decoded`}
      </div>
      <div className="call-list">
        {parsedMethods.map((m, index) => {
          return (
            <CallItem key={index} call={m} index={index} nameMap={nameMap} />
          );
        })}
      </div>
    </StyledCallsTooltipWrapper>
  );
};
const MethodTooltip = ({ method, parsedMethods }) => {
  const callsCount = parsedMethods.length;
  if (callsCount === 0) return method;
  return <CallsTooltip method={method} parsedMethods={parsedMethods} />;
};

export const method = {
  title: (
    <Translation>
      {t => t(translations.general.table.transaction.method)}
    </Translation>
  ),
  dataIndex: 'method',
  key: 'method',
  width: 1,
  render: (value, row) => {
    if (!value || value === '0x') {
      return '--';
    }
    const reg = /([^(]*)(?=\(.*\))/;
    const match = reg.exec(value);
    let text = '';
    if (match) {
      text = match[0];
    } else {
      text = value;
    }

    const parsedMethods = row.parsedMethods ?? [];
    const callsCount = parsedMethods.length;

    return (
      <StyledMethodContainerWrapper>
        <MethodHighlight scope="method" value={text}>
          <Tooltip
            title={
              <MethodTooltip method={text} parsedMethods={parsedMethods} />
            }
            className="tooltip-trigger"
          >
            <StyledMethodWrapper>
              <span className="method-name">{text}</span>
              {callsCount > 0 ? (
                <span className="calls-count">{callsCount}</span>
              ) : null}
            </StyledMethodWrapper>
          </Tooltip>
        </MethodHighlight>
      </StyledMethodContainerWrapper>
    );
  },
};

export const blockHeight = {
  title: (
    <Translation>{t => t(translations.general.table.block.height)}</Translation>
  ),
  dataIndex: 'epoch',
  key: 'epoch',
  width: 1,
  render: value => <Link href={`/block/${value}`}>{value}</Link>,
};

export const position = {
  title: (
    <Translation>
      {t => t(translations.general.table.aaTransaction.position)}
    </Translation>
  ),
  dataIndex: 'position',
  key: 'position',
  width: 1,
};

export const internalTxns = {
  title: (
    <Translation>
      {t => t(translations.general.table.aaTransaction.internalTxns)}
    </Translation>
  ),
  dataIndex: 'internalTxnCount',
  key: 'internalTxnCount',
  width: 1,
};

export const tokenTxns = {
  title: (
    <Translation>
      {t => t(translations.general.table.aaTransaction.tokenTxns)}
    </Translation>
  ),
  dataIndex: 'tokenTxnCount',
  key: 'tokenTxnCount',
  width: 1,
};

export const nftTxns = {
  title: (
    <Translation>
      {t => t(translations.general.table.aaTransaction.nftTxns)}
    </Translation>
  ),
  dataIndex: 'nftTxnCount',
  key: 'nftTxnCount',
  width: 1,
};

export const aaGasFee = {
  title: (
    <Translation>
      {t => t(translations.general.table.aaTransaction.aaTransactionFee)}
    </Translation>
  ),
  dataIndex: 'actualGasCost',
  key: 'actualGasCost',
  width: 1,
  render: value =>
    value ? (
      <Text tag="span" hoverValue={`${formatBalance(value, 0, true)} CFX`}>
        {formatNumber(value, {
          precision: 6,
          minNum: 1e-6,
        })}{' '}
        CFX
      </Text>
    ) : (
      <NotApplicable />
    ),
};

export const aaTxnFee = {
  title: (
    <Translation>
      {t => t(translations.general.table.aaTransaction.transactionFee)}
    </Translation>
  ),
  dataIndex: 'txnFee',
  key: 'txnFee',
  width: 1,
  render: value =>
    value ? (
      <Text tag="span" hoverValue={`${formatBalance(value, 0, true)} CFX`}>
        {formatNumber(value, {
          precision: 6,
          minNum: 1e-6,
        })}{' '}
        CFX
      </Text>
    ) : (
      <NotApplicable />
    ),
};

export const aaCount = {
  title: (
    <Translation>
      {t => t(translations.general.table.aaTransaction.aaCount)}
    </Translation>
  ),
  dataIndex: 'txCount',
  key: 'txCount',
  width: 1,
};

export const txnFee = {
  title: (
    <Translation>
      {t => t(translations.general.table.aaTransaction.transactionFee)}
    </Translation>
  ),
  dataIndex: 'txnFee',
  key: 'txnFee',
  width: 1,
  render: value =>
    value ? (
      <Text tag="span" hoverValue={`${formatBalance(value, 0, true)} CFX`}>
        {formatNumber(value, {
          precision: 6,
          minNum: 1e-6,
        })}{' '}
        CFX
      </Text>
    ) : (
      <NotApplicable />
    ),
};

export const gasUsed = {
  title: (
    <Translation>
      {t => t(translations.general.table.aaTransaction.gasUsed)}
    </Translation>
  ),
  dataIndex: 'actualGasUsed',
  key: 'actualGasUsed',
  width: 1,
  render: value => {
    if (value && value !== '0') {
      return toThousands(value);
    }
    return <NotApplicable />;
  },
};

export const value = {
  title: (
    <Translation>
      {t => t(translations.general.table.transaction.value)}
    </Translation>
  ),
  dataIndex: 'value',
  key: 'value',
  width: 1,
  render: value =>
    value ? (
      <Text tag="span" hoverValue={`${formatBalance(value, 0, true)} CFX`}>
        {`${formatBalance(value, 0)} CFX`}
      </Text>
    ) : (
      '--'
    ),
};

const HashWrapper = styled.div`
  display: flex;
  align-items: center;
  .tooltip-trigger {
    display: flex;
    align-items: center;
  }
  .status {
    margin-right: 4px;
    &.warning {
      color: #ffc107;
    }
  }
`;

const SpanWrap = styled.span`
  display: inline-block;
  text-overflow: ellipsis;
  max-width: 85px;
  overflow: hidden;
  vertical-align: bottom;
`;

const StyledMethodContainerWrapper = styled.span`
  display: flex;
  .method-warning {
    flex-shrink: 0;
  }
  .method-warning-icon {
    width: 16px;
    height: 16px;
    vertical-align: bottom;
    margin-bottom: 3px;
  }
`;
const MethodHighlight = styled(ValueHighlight)`
  height: 20px;
  padding: 0;
  min-width: 0;
  max-width: 100%;
  .tooltip-trigger {
    display: flex;
    height: 20px;
    min-width: 0;
    max-width: 100%;
  }
`;
const StyledMethodWrapper = styled.span`
  background: rgba(171, 172, 181, 0.1);
  border-radius: 10px;
  padding: 0 8px;
  font-size: 10px;
  font-weight: 500;
  color: #424a71;
  height: 20px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  box-sizing: border-box;
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
  white-space: nowrap;

  .method-name {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .calls-count {
    border-radius: 10px;
    background: rgba(155, 158, 172, 0.2);
    display: flex;
    flex-shrink: 0;
    min-width: 16px;
    height: 16px;
    flex-direction: column;
    justify-content: center;
    align-items: center;
  }
`;

const StyledCallsTooltipWrapper = styled.div`
  color: #ececec;

  font-size: 12px;
  font-style: normal;
  line-height: 20px;
  .calls-title {
    font-weight: 500;
  }
  .call-item {
    font-weight: 450;
  }
`;
